import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    // Get total loans outstanding
    const loansQuery = await sql`
      SELECT 
        COUNT(*) as total_loans,
        COALESCE(SUM(outstanding_balance), 0) as total_outstanding
      FROM loans 
      WHERE loan_status = 'active'
    `;

    // Get total savings balance
    const savingsQuery = await sql`
      SELECT 
        COUNT(*) as total_accounts,
        COALESCE(SUM(balance), 0) as total_balance
      FROM savings_accounts 
      WHERE status = 'active'
    `;

    // Get active customers count
    const customersQuery = await sql`
      SELECT COUNT(*) as total_customers
      FROM customers 
      WHERE account_status = 'active'
    `;

    // Get monthly collections (sum of loan payments this month)
    const collectionsQuery = await sql`
      SELECT COALESCE(SUM(amount), 0) as monthly_collections
      FROM transactions 
      WHERE transaction_type = 'loan_payment' 
      AND created_at >= DATE_TRUNC('month', CURRENT_DATE)
      AND status = 'completed'
    `;

    // Get recent transactions
    const recentTransactionsQuery = await sql`
      SELECT 
        t.id,
        t.transaction_type as type,
        CONCAT(c.first_name, ' ', c.last_name) as customer,
        t.amount,
        t.created_at::date as date,
        t.status
      FROM transactions t
      JOIN customers c ON t.customer_id = c.id
      ORDER BY t.created_at DESC
      LIMIT 5
    `;

    // Get loan performance data
    const loanPerformanceQuery = await sql`
      SELECT 
        loan_status as status,
        COUNT(*) as count,
        COALESCE(SUM(outstanding_balance), 0) as amount
      FROM loans 
      GROUP BY loan_status
    `;

    const [
      loans,
      savings,
      customers,
      collections,
      recentTransactions,
      loanPerformance,
    ] = await sql.transaction([
      loansQuery,
      savingsQuery,
      customersQuery,
      collectionsQuery,
      recentTransactionsQuery,
      loanPerformanceQuery,
    ]);

    const dashboardData = {
      totalLoansOutstanding: parseFloat(loans[0]?.total_outstanding || 0),
      totalSavingsBalance: parseFloat(savings[0]?.total_balance || 0),
      activeCustomers: parseInt(customers[0]?.total_customers || 0),
      monthlyCollections: parseFloat(collections[0]?.monthly_collections || 0),
      recentTransactions: recentTransactions.map((transaction) => ({
        ...transaction,
        date: transaction.date,
        status:
          transaction.status === "completed"
            ? "Completed"
            : transaction.status === "pending"
              ? "Pending"
              : "Failed",
      })),
      loanPerformance: loanPerformance,
    };

    return Response.json(dashboardData);
  } catch (error) {
    console.error("Dashboard overview error:", error);
    return Response.json(
      { error: "Failed to fetch dashboard data" },
      { status: 500 },
    );
  }
}
