import sql from "@/app/api/utils/sql";

// Get savings transactions
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const account_id = searchParams.get("account_id");
    const customer_id = searchParams.get("customer_id");

    let transactions;
    if (account_id) {
      transactions = await sql`
        SELECT 
          st.*,
          sa.account_number,
          sa.account_type,
          c.first_name,
          c.last_name
        FROM savings_transactions st
        JOIN savings_accounts sa ON st.account_id = sa.id
        JOIN customers c ON st.customer_id = c.id
        WHERE st.account_id = ${account_id}
        ORDER BY st.transaction_date DESC
      `;
    } else if (customer_id) {
      transactions = await sql`
        SELECT 
          st.*,
          sa.account_number,
          sa.account_type,
          c.first_name,
          c.last_name
        FROM savings_transactions st
        JOIN savings_accounts sa ON st.account_id = sa.id
        JOIN customers c ON st.customer_id = c.id
        WHERE st.customer_id = ${customer_id}
        ORDER BY st.transaction_date DESC
      `;
    } else {
      transactions = await sql`
        SELECT 
          st.*,
          sa.account_number,
          sa.account_type,
          c.first_name,
          c.last_name
        FROM savings_transactions st
        JOIN savings_accounts sa ON st.account_id = sa.id
        JOIN customers c ON st.customer_id = c.id
        ORDER BY st.transaction_date DESC
        LIMIT 100
      `;
    }

    return Response.json({ transactions });
  } catch (error) {
    console.error("Error fetching savings transactions:", error);
    return Response.json(
      { error: "Failed to fetch savings transactions" },
      { status: 500 },
    );
  }
}

// Process a savings transaction (deposit/withdrawal)
export async function POST(request) {
  try {
    const data = await request.json();
    const {
      account_id,
      transaction_type, // 'deposit' or 'withdrawal'
      amount,
      description,
      reference_number,
    } = data;

    if (amount <= 0) {
      return Response.json(
        { error: "Amount must be greater than zero" },
        { status: 400 },
      );
    }

    if (!["deposit", "withdrawal"].includes(transaction_type)) {
      return Response.json(
        { error: "Invalid transaction type" },
        { status: 400 },
      );
    }

    const result = await sql.transaction(async (txn) => {
      // Get savings account details
      const account = await txn`
        SELECT * FROM savings_accounts WHERE id = ${account_id}
      `;

      if (account.length === 0) {
        throw new Error("Savings account not found");
      }

      const accountData = account[0];
      const currentBalance = parseFloat(accountData.balance);

      // Calculate new balance
      let newBalance;
      if (transaction_type === "deposit") {
        newBalance = currentBalance + amount;
      } else {
        // withdrawal
        if (currentBalance < amount) {
          throw new Error("Insufficient funds");
        }
        if (currentBalance - amount < parseFloat(accountData.minimum_balance)) {
          throw new Error(
            "Withdrawal would violate minimum balance requirement",
          );
        }
        newBalance = currentBalance - amount;
      }

      // Generate transaction ID
      const transaction_id = `STX${Date.now()}${Math.floor(Math.random() * 1000)}`;

      // Create savings transaction record
      const savingsTransaction = await txn`
        INSERT INTO savings_transactions (
          transaction_id,
          account_id,
          customer_id,
          transaction_type,
          amount,
          balance_before,
          balance_after,
          description,
          reference_number,
          transaction_date
        ) VALUES (
          ${transaction_id},
          ${account_id},
          ${accountData.customer_id},
          ${transaction_type},
          ${amount},
          ${currentBalance},
          ${newBalance},
          ${description || `Savings ${transaction_type}`},
          ${reference_number || transaction_id},
          ${new Date().toISOString().split("T")[0]}
        ) RETURNING *
      `;

      // Update savings account balance
      await txn`
        UPDATE savings_accounts 
        SET 
          balance = ${newBalance},
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ${account_id}
      `;

      // Create general transaction record
      const general_transaction_id = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;

      await txn`
        INSERT INTO transactions (
          transaction_id,
          customer_id,
          account_id,
          transaction_type,
          amount,
          balance_after,
          description,
          reference_number
        ) VALUES (
          ${general_transaction_id},
          ${accountData.customer_id},
          ${account_id},
          ${transaction_type === "deposit" ? "savings_deposit" : "savings_withdrawal"},
          ${transaction_type === "deposit" ? amount : -amount},
          ${newBalance},
          ${description || `Savings ${transaction_type}`},
          ${transaction_id}
        )
      `;

      // Double entry accounting
      const gl_transaction_id = `GL${Date.now()}${Math.floor(Math.random() * 1000)}`;

      // Get account IDs
      const cashAccount =
        await txn`SELECT id FROM chart_of_accounts WHERE account_code = '1101'`;
      const savingsDepositsAccount =
        await txn`SELECT id FROM chart_of_accounts WHERE account_code = '2101'`;

      if (transaction_type === "deposit") {
        // Debit Cash
        await txn`
          INSERT INTO general_ledger (
            transaction_id, account_id, debit_amount, credit_amount, 
            description, reference_number, transaction_date
          ) VALUES (
            ${gl_transaction_id},
            ${cashAccount[0].id},
            ${amount},
            0,
            'Savings deposit received',
            ${transaction_id},
            ${new Date().toISOString().split("T")[0]}
          )
        `;

        // Credit Customer Savings Deposits
        await txn`
          INSERT INTO general_ledger (
            transaction_id, account_id, debit_amount, credit_amount, 
            description, reference_number, transaction_date
          ) VALUES (
            ${gl_transaction_id},
            ${savingsDepositsAccount[0].id},
            0,
            ${amount},
            'Customer savings deposit',
            ${transaction_id},
            ${new Date().toISOString().split("T")[0]}
          )
        `;
      } else {
        // withdrawal
        // Debit Customer Savings Deposits
        await txn`
          INSERT INTO general_ledger (
            transaction_id, account_id, debit_amount, credit_amount, 
            description, reference_number, transaction_date
          ) VALUES (
            ${gl_transaction_id},
            ${savingsDepositsAccount[0].id},
            ${amount},
            0,
            'Customer savings withdrawal',
            ${transaction_id},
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
            ${amount},
            'Savings withdrawal paid',
            ${transaction_id},
            ${new Date().toISOString().split("T")[0]}
          )
        `;
      }

      return {
        transaction: savingsTransaction[0],
        newBalance: newBalance,
      };
    });

    return Response.json(result);
  } catch (error) {
    console.error("Error processing savings transaction:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
