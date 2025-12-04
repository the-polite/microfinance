import sql from "@/app/api/utils/sql";

// Get balance sheet report
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const asOfDate =
      searchParams.get("as_of_date") || new Date().toISOString().split("T")[0];

    // Get asset accounts
    const assetAccounts = await sql`
      SELECT 
        coa.account_code,
        coa.account_name,
        coa.account_type,
        COALESCE(SUM(gl.debit_amount), 0) - COALESCE(SUM(gl.credit_amount), 0) as balance
      FROM chart_of_accounts coa
      LEFT JOIN general_ledger gl ON coa.id = gl.account_id 
        AND gl.transaction_date <= ${asOfDate}
      WHERE coa.account_type = 'ASSET' AND coa.is_active = true
      GROUP BY coa.id, coa.account_code, coa.account_name, coa.account_type
      ORDER BY coa.account_code
    `;

    // Get liability accounts
    const liabilityAccounts = await sql`
      SELECT 
        coa.account_code,
        coa.account_name,
        coa.account_type,
        COALESCE(SUM(gl.credit_amount), 0) - COALESCE(SUM(gl.debit_amount), 0) as balance
      FROM chart_of_accounts coa
      LEFT JOIN general_ledger gl ON coa.id = gl.account_id 
        AND gl.transaction_date <= ${asOfDate}
      WHERE coa.account_type = 'LIABILITY' AND coa.is_active = true
      GROUP BY coa.id, coa.account_code, coa.account_name, coa.account_type
      ORDER BY coa.account_code
    `;

    // Get equity accounts
    const equityAccounts = await sql`
      SELECT 
        coa.account_code,
        coa.account_name,
        coa.account_type,
        COALESCE(SUM(gl.credit_amount), 0) - COALESCE(SUM(gl.debit_amount), 0) as balance
      FROM chart_of_accounts coa
      LEFT JOIN general_ledger gl ON coa.id = gl.account_id 
        AND gl.transaction_date <= ${asOfDate}
      WHERE coa.account_type = 'EQUITY' AND coa.is_active = true
      GROUP BY coa.id, coa.account_code, coa.account_name, coa.account_type
      ORDER BY coa.account_code
    `;

    // Get net income for the year (to add to retained earnings)
    const yearStart = asOfDate.substring(0, 4) + "-01-01";
    const netIncomeResult = await sql`
      SELECT 
        COALESCE(
          (SELECT SUM(gl.credit_amount - gl.debit_amount) 
           FROM general_ledger gl 
           JOIN chart_of_accounts coa ON gl.account_id = coa.id 
           WHERE coa.account_type = 'INCOME' 
           AND gl.transaction_date >= ${yearStart} 
           AND gl.transaction_date <= ${asOfDate}), 0
        ) - 
        COALESCE(
          (SELECT SUM(gl.debit_amount - gl.credit_amount) 
           FROM general_ledger gl 
           JOIN chart_of_accounts coa ON gl.account_id = coa.id 
           WHERE coa.account_type = 'EXPENSE' 
           AND gl.transaction_date >= ${yearStart} 
           AND gl.transaction_date <= ${asOfDate}), 0
        ) as net_income
    `;

    const netIncome = parseFloat(netIncomeResult[0].net_income) || 0;

    // Separate assets by current and fixed
    const currentAssets = assetAccounts.filter((acc) =>
      acc.account_code.startsWith("11"),
    );
    const fixedAssets = assetAccounts.filter((acc) =>
      acc.account_code.startsWith("12"),
    );

    // Separate liabilities by current and long-term
    const currentLiabilities = liabilityAccounts.filter((acc) =>
      acc.account_code.startsWith("21"),
    );
    const longTermLiabilities = liabilityAccounts.filter((acc) =>
      acc.account_code.startsWith("22"),
    );

    // Calculate totals
    const totalCurrentAssets = currentAssets.reduce(
      (sum, acc) => sum + parseFloat(acc.balance),
      0,
    );
    const totalFixedAssets = fixedAssets.reduce(
      (sum, acc) => sum + parseFloat(acc.balance),
      0,
    );
    const totalAssets = totalCurrentAssets + totalFixedAssets;

    const totalCurrentLiabilities = currentLiabilities.reduce(
      (sum, acc) => sum + parseFloat(acc.balance),
      0,
    );
    const totalLongTermLiabilities = longTermLiabilities.reduce(
      (sum, acc) => sum + parseFloat(acc.balance),
      0,
    );
    const totalLiabilities = totalCurrentLiabilities + totalLongTermLiabilities;

    const totalEquity =
      equityAccounts.reduce((sum, acc) => sum + parseFloat(acc.balance), 0) +
      netIncome;
    const totalLiabilitiesAndEquity = totalLiabilities + totalEquity;

    // Calculate key financial ratios
    const workingCapital = totalCurrentAssets - totalCurrentLiabilities;
    const currentRatio =
      totalCurrentLiabilities > 0
        ? totalCurrentAssets / totalCurrentLiabilities
        : 0;
    const debtToEquityRatio =
      totalEquity > 0 ? totalLiabilities / totalEquity : 0;
    const equityRatio = totalAssets > 0 ? (totalEquity / totalAssets) * 100 : 0;

    return Response.json({
      assets: {
        current_assets: {
          total: totalCurrentAssets,
          accounts: currentAssets,
        },
        fixed_assets: {
          total: totalFixedAssets,
          accounts: fixedAssets,
        },
        total: totalAssets,
      },
      liabilities: {
        current_liabilities: {
          total: totalCurrentLiabilities,
          accounts: currentLiabilities,
        },
        long_term_liabilities: {
          total: totalLongTermLiabilities,
          accounts: longTermLiabilities,
        },
        total: totalLiabilities,
      },
      equity: {
        equity_accounts: equityAccounts,
        net_income: netIncome,
        total: totalEquity,
      },
      summary: {
        total_assets: totalAssets,
        total_liabilities: totalLiabilities,
        total_equity: totalEquity,
        total_liabilities_and_equity: totalLiabilitiesAndEquity,
        is_balanced: Math.abs(totalAssets - totalLiabilitiesAndEquity) < 0.01,
      },
      financial_ratios: {
        working_capital: workingCapital,
        current_ratio: currentRatio,
        debt_to_equity_ratio: debtToEquityRatio,
        equity_ratio: equityRatio,
      },
      as_of_date: asOfDate,
    });
  } catch (error) {
    console.error("Error generating balance sheet:", error);
    return Response.json(
      { error: "Failed to generate balance sheet" },
      { status: 500 },
    );
  }
}
