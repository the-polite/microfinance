import sql from "@/app/api/utils/sql";

// Get profit and loss statement
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("start_date") || "2024-01-01";
    const endDate =
      searchParams.get("end_date") || new Date().toISOString().split("T")[0];

    // Get income accounts
    const incomeAccounts = await sql`
      SELECT 
        coa.account_code,
        coa.account_name,
        coa.account_type,
        COALESCE(SUM(gl.credit_amount), 0) - COALESCE(SUM(gl.debit_amount), 0) as amount
      FROM chart_of_accounts coa
      LEFT JOIN general_ledger gl ON coa.id = gl.account_id 
        AND gl.transaction_date >= ${startDate}
        AND gl.transaction_date <= ${endDate}
      WHERE coa.account_type = 'INCOME' AND coa.is_active = true
      GROUP BY coa.id, coa.account_code, coa.account_name, coa.account_type
      ORDER BY coa.account_code
    `;

    // Get expense accounts
    const expenseAccounts = await sql`
      SELECT 
        coa.account_code,
        coa.account_name,
        coa.account_type,
        COALESCE(SUM(gl.debit_amount), 0) - COALESCE(SUM(gl.credit_amount), 0) as amount
      FROM chart_of_accounts coa
      LEFT JOIN general_ledger gl ON coa.id = gl.account_id 
        AND gl.transaction_date >= ${startDate}
        AND gl.transaction_date <= ${endDate}
      WHERE coa.account_type = 'EXPENSE' AND coa.is_active = true
      GROUP BY coa.id, coa.account_code, coa.account_name, coa.account_type
      ORDER BY coa.account_code
    `;

    // Calculate totals
    const totalIncome = incomeAccounts.reduce(
      (sum, account) => sum + parseFloat(account.amount),
      0,
    );
    const totalExpenses = expenseAccounts.reduce(
      (sum, account) => sum + parseFloat(account.amount),
      0,
    );
    const netIncome = totalIncome - totalExpenses;

    // Separate income by subcategories
    const interestIncome = incomeAccounts.filter((acc) =>
      acc.account_code.startsWith("41"),
    );
    const feeIncome = incomeAccounts.filter((acc) =>
      acc.account_code.startsWith("42"),
    );
    const otherIncome = incomeAccounts.filter(
      (acc) =>
        !acc.account_code.startsWith("41") &&
        !acc.account_code.startsWith("42"),
    );

    // Separate expenses by subcategories
    const interestExpenses = expenseAccounts.filter((acc) =>
      acc.account_code.startsWith("51"),
    );
    const operatingExpenses = expenseAccounts.filter((acc) =>
      acc.account_code.startsWith("52"),
    );
    const otherExpenses = expenseAccounts.filter(
      (acc) =>
        !acc.account_code.startsWith("51") &&
        !acc.account_code.startsWith("52"),
    );

    // Calculate key financial ratios
    const operatingIncome =
      totalIncome -
      operatingExpenses.reduce((sum, acc) => sum + parseFloat(acc.amount), 0);
    const grossProfitMargin =
      totalIncome > 0 ? (operatingIncome / totalIncome) * 100 : 0;
    const netProfitMargin =
      totalIncome > 0 ? (netIncome / totalIncome) * 100 : 0;

    return Response.json({
      income: {
        total: totalIncome,
        categories: {
          interest_income: {
            total: interestIncome.reduce(
              (sum, acc) => sum + parseFloat(acc.amount),
              0,
            ),
            accounts: interestIncome,
          },
          fee_income: {
            total: feeIncome.reduce(
              (sum, acc) => sum + parseFloat(acc.amount),
              0,
            ),
            accounts: feeIncome,
          },
          other_income: {
            total: otherIncome.reduce(
              (sum, acc) => sum + parseFloat(acc.amount),
              0,
            ),
            accounts: otherIncome,
          },
        },
      },
      expenses: {
        total: totalExpenses,
        categories: {
          interest_expenses: {
            total: interestExpenses.reduce(
              (sum, acc) => sum + parseFloat(acc.amount),
              0,
            ),
            accounts: interestExpenses,
          },
          operating_expenses: {
            total: operatingExpenses.reduce(
              (sum, acc) => sum + parseFloat(acc.amount),
              0,
            ),
            accounts: operatingExpenses,
          },
          other_expenses: {
            total: otherExpenses.reduce(
              (sum, acc) => sum + parseFloat(acc.amount),
              0,
            ),
            accounts: otherExpenses,
          },
        },
      },
      summary: {
        total_income: totalIncome,
        total_expenses: totalExpenses,
        operating_income: operatingIncome,
        net_income: netIncome,
        gross_profit_margin: grossProfitMargin,
        net_profit_margin: netProfitMargin,
      },
      period: {
        start_date: startDate,
        end_date: endDate,
      },
    });
  } catch (error) {
    console.error("Error generating profit and loss statement:", error);
    return Response.json(
      { error: "Failed to generate profit and loss statement" },
      { status: 500 },
    );
  }
}
