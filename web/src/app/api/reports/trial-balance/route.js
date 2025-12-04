import sql from "@/app/api/utils/sql";

// Get trial balance report
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("start_date") || "2024-01-01";
    const endDate =
      searchParams.get("end_date") || new Date().toISOString().split("T")[0];

    const trialBalance = await sql`
      SELECT 
        coa.account_code,
        coa.account_name,
        coa.account_type,
        COALESCE(SUM(gl.debit_amount), 0) as total_debits,
        COALESCE(SUM(gl.credit_amount), 0) as total_credits,
        CASE 
          WHEN coa.account_type IN ('ASSET', 'EXPENSE') THEN 
            COALESCE(SUM(gl.debit_amount), 0) - COALESCE(SUM(gl.credit_amount), 0)
          ELSE 
            COALESCE(SUM(gl.credit_amount), 0) - COALESCE(SUM(gl.debit_amount), 0)
        END as balance
      FROM chart_of_accounts coa
      LEFT JOIN general_ledger gl ON coa.id = gl.account_id 
        AND gl.transaction_date >= ${startDate}
        AND gl.transaction_date <= ${endDate}
      WHERE coa.is_active = true
      GROUP BY coa.id, coa.account_code, coa.account_name, coa.account_type
      ORDER BY coa.account_code
    `;

    // Calculate totals
    const totalDebits = trialBalance.reduce(
      (sum, account) => sum + parseFloat(account.total_debits),
      0,
    );
    const totalCredits = trialBalance.reduce(
      (sum, account) => sum + parseFloat(account.total_credits),
      0,
    );

    // Separate by account types
    const assetAccounts = trialBalance.filter(
      (account) => account.account_type === "ASSET",
    );
    const liabilityAccounts = trialBalance.filter(
      (account) => account.account_type === "LIABILITY",
    );
    const equityAccounts = trialBalance.filter(
      (account) => account.account_type === "EQUITY",
    );
    const incomeAccounts = trialBalance.filter(
      (account) => account.account_type === "INCOME",
    );
    const expenseAccounts = trialBalance.filter(
      (account) => account.account_type === "EXPENSE",
    );

    return Response.json({
      trial_balance: trialBalance,
      summary: {
        total_debits: totalDebits,
        total_credits: totalCredits,
        difference: totalDebits - totalCredits,
        is_balanced: Math.abs(totalDebits - totalCredits) < 0.01,
      },
      by_type: {
        assets: assetAccounts,
        liabilities: liabilityAccounts,
        equity: equityAccounts,
        income: incomeAccounts,
        expenses: expenseAccounts,
      },
      period: {
        start_date: startDate,
        end_date: endDate,
      },
    });
  } catch (error) {
    console.error("Error generating trial balance:", error);
    return Response.json(
      { error: "Failed to generate trial balance" },
      { status: 500 },
    );
  }
}
