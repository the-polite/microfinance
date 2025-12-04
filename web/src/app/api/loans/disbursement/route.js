import sql from "@/app/api/utils/sql";

// Disburse an approved loan
export async function POST(request) {
  try {
    const data = await request.json();
    const {
      application_id,
      approved_amount,
      interest_rate,
      loan_term_months,
      disbursement_account_number,
    } = data;

    // Start transaction
    const result = await sql.transaction(async (txn) => {
      // Get application details
      const application = await txn`
        SELECT * FROM loan_applications 
        WHERE application_id = ${application_id} AND application_status = 'approved'
      `;

      if (application.length === 0) {
        throw new Error("Application not found or not approved");
      }

      const app = application[0];

      // Calculate monthly payment using PMT formula
      const monthlyRate = interest_rate / 100 / 12;
      const monthlyPayment =
        (approved_amount *
          monthlyRate *
          Math.pow(1 + monthlyRate, loan_term_months)) /
        (Math.pow(1 + monthlyRate, loan_term_months) - 1);

      // Generate loan ID
      const loan_id = `LN${Date.now()}${Math.floor(Math.random() * 1000)}`;

      // Create loan record
      const loan = await txn`
        INSERT INTO loans (
          loan_id,
          customer_id,
          loan_type,
          principal_amount,
          interest_rate,
          loan_term_months,
          monthly_payment,
          outstanding_balance,
          next_payment_date,
          disbursement_date,
          maturity_date
        ) VALUES (
          ${loan_id},
          ${app.customer_id},
          ${app.loan_type},
          ${approved_amount},
          ${interest_rate},
          ${loan_term_months},
          ${monthlyPayment.toFixed(2)},
          ${approved_amount},
          ${new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]},
          ${new Date().toISOString().split("T")[0]},
          ${new Date(Date.now() + loan_term_months * 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]}
        ) RETURNING *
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
          ${app.customer_id},
          ${loan[0].id},
          'loan_disbursement',
          ${approved_amount},
          ${"Loan disbursement for " + app.loan_type},
          ${loan_id}
        )
      `;

      // Double entry accounting - Debit Loans Receivable, Credit Cash
      const gl_transaction_id = `GL${Date.now()}${Math.floor(Math.random() * 1000)}`;

      // Get account IDs for double entry
      const loansReceivableAccount = await txn`
        SELECT id FROM chart_of_accounts WHERE account_code = '1102'
      `;
      const cashAccount = await txn`
        SELECT id FROM chart_of_accounts WHERE account_code = '1101'
      `;

      // Debit Loans Receivable
      await txn`
        INSERT INTO general_ledger (
          transaction_id, account_id, debit_amount, credit_amount, 
          description, reference_number, transaction_date
        ) VALUES (
          ${gl_transaction_id},
          ${loansReceivableAccount[0].id},
          ${approved_amount},
          0,
          'Loan disbursement',
          ${loan_id},
          ${new Date().toISOString().split("T")[0]}
        )
      `;

      // Credit Cash
      await txn`
        INSERT INTO general_ledger (
          transaction_id, account_id, debit_amount, credit_amount, 
          description, reference_number, transaction_date
        ) VALUES (
          ${gl_transaction_id},
          ${cashAccount[0].id},
          0,
          ${approved_amount},
          'Loan disbursement',
          ${loan_id},
          ${new Date().toISOString().split("T")[0]}
        )
      `;

      return { loan: loan[0] };
    });

    return Response.json(result);
  } catch (error) {
    console.error("Error disbursing loan:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
