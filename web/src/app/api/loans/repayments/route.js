import sql from "@/app/api/utils/sql";

// Get loan repayments
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const loan_id = searchParams.get("loan_id");

    let query = `
      SELECT 
        lr.*,
        l.loan_id,
        l.loan_type,
        c.first_name,
        c.last_name
      FROM loan_repayments lr
      JOIN loans l ON lr.loan_id = l.id
      JOIN customers c ON lr.customer_id = c.id
    `;

    let repayments;
    if (loan_id) {
      repayments = await sql`
        SELECT 
          lr.*,
          l.loan_id,
          l.loan_type,
          c.first_name,
          c.last_name
        FROM loan_repayments lr
        JOIN loans l ON lr.loan_id = l.id
        JOIN customers c ON lr.customer_id = c.id
        WHERE l.id = ${loan_id}
        ORDER BY lr.payment_date DESC
      `;
    } else {
      repayments = await sql`
        SELECT 
          lr.*,
          l.loan_id,
          l.loan_type,
          c.first_name,
          c.last_name
        FROM loan_repayments lr
        JOIN loans l ON lr.loan_id = l.id
        JOIN customers c ON lr.customer_id = c.id
        ORDER BY lr.payment_date DESC
        LIMIT 100
      `;
    }

    return Response.json({ repayments });
  } catch (error) {
    console.error("Error fetching loan repayments:", error);
    return Response.json(
      { error: "Failed to fetch loan repayments" },
      { status: 500 },
    );
  }
}

// Process a loan repayment
export async function POST(request) {
  try {
    const data = await request.json();
    const {
      loan_id,
      payment_amount,
      payment_method = "cash",
      reference_number,
    } = data;

    const result = await sql.transaction(async (txn) => {
      // Get loan details
      const loan = await txn`
        SELECT * FROM loans WHERE id = ${loan_id}
      `;

      if (loan.length === 0) {
        throw new Error("Loan not found");
      }

      const loanData = loan[0];

      if (loanData.outstanding_balance <= 0) {
        throw new Error("Loan is already fully paid");
      }

      // Calculate interest and principal allocation
      const monthlyInterestRate = loanData.interest_rate / 100 / 12;
      const interestAmount = loanData.outstanding_balance * monthlyInterestRate;
      const principalAmount = Math.max(0, payment_amount - interestAmount);
      const newOutstandingBalance = Math.max(
        0,
        loanData.outstanding_balance - principalAmount,
      );

      // Generate repayment ID
      const repayment_id = `REP${Date.now()}${Math.floor(Math.random() * 1000)}`;

      // Create repayment record
      const repayment = await txn`
        INSERT INTO loan_repayments (
          repayment_id,
          loan_id,
          customer_id,
          payment_amount,
          principal_amount,
          interest_amount,
          outstanding_balance,
          payment_date,
          payment_method,
          reference_number
        ) VALUES (
          ${repayment_id},
          ${loan_id},
          ${loanData.customer_id},
          ${payment_amount},
          ${principalAmount},
          ${interestAmount},
          ${newOutstandingBalance},
          ${new Date().toISOString().split("T")[0]},
          ${payment_method},
          ${reference_number || repayment_id}
        ) RETURNING *
      `;

      // Update loan outstanding balance
      let nextPaymentDate = loanData.next_payment_date;
      let loanStatus = "active";

      if (newOutstandingBalance === 0) {
        loanStatus = "completed";
        nextPaymentDate = null;
      } else {
        // Calculate next payment date (add 30 days)
        nextPaymentDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0];
      }

      await txn`
        UPDATE loans 
        SET 
          outstanding_balance = ${newOutstandingBalance},
          next_payment_date = ${nextPaymentDate},
          loan_status = ${loanStatus},
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ${loan_id}
      `;

      // Create transaction record
      const transaction_id = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;

      await txn`
        INSERT INTO transactions (
          transaction_id,
          customer_id,
          loan_id,
          transaction_type,
          amount,
          description,
          reference_number
        ) VALUES (
          ${transaction_id},
          ${loanData.customer_id},
          ${loan_id},
          'loan_repayment',
          ${payment_amount},
          ${"Loan repayment - Principal: ₦" + principalAmount.toFixed(2) + ", Interest: ₦" + interestAmount.toFixed(2)},
          ${repayment_id}
        )
      `;

      // Double entry accounting
      const gl_transaction_id = `GL${Date.now()}${Math.floor(Math.random() * 1000)}`;

      // Get account IDs
      const cashAccount =
        await txn`SELECT id FROM chart_of_accounts WHERE account_code = '1101'`;
      const loansReceivableAccount =
        await txn`SELECT id FROM chart_of_accounts WHERE account_code = '1102'`;
      const interestIncomeAccount =
        await txn`SELECT id FROM chart_of_accounts WHERE account_code = '4101'`;

      // Debit Cash
      await txn`
        INSERT INTO general_ledger (
          transaction_id, account_id, debit_amount, credit_amount, 
          description, reference_number, transaction_date
        ) VALUES (
          ${gl_transaction_id},
          ${cashAccount[0].id},
          ${payment_amount},
          0,
          'Loan repayment received',
          ${repayment_id},
          ${new Date().toISOString().split("T")[0]}
        )
      `;

      // Credit Loans Receivable (principal portion)
      if (principalAmount > 0) {
        await txn`
          INSERT INTO general_ledger (
            transaction_id, account_id, debit_amount, credit_amount, 
            description, reference_number, transaction_date
          ) VALUES (
            ${gl_transaction_id},
            ${loansReceivableAccount[0].id},
            0,
            ${principalAmount},
            'Loan principal repayment',
            ${repayment_id},
            ${new Date().toISOString().split("T")[0]}
          )
        `;
      }

      // Credit Interest Income (interest portion)
      if (interestAmount > 0) {
        await txn`
          INSERT INTO general_ledger (
            transaction_id, account_id, debit_amount, credit_amount, 
            description, reference_number, transaction_date
          ) VALUES (
            ${gl_transaction_id},
            ${interestIncomeAccount[0].id},
            0,
            ${interestAmount},
            'Interest income on loan',
            ${repayment_id},
            ${new Date().toISOString().split("T")[0]}
          )
        `;
      }

      return { repayment: repayment[0] };
    });

    return Response.json(result);
  } catch (error) {
    console.error("Error processing loan repayment:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
