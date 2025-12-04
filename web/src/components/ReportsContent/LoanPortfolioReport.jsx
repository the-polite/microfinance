import { CreditCard, TrendingUp, Scale, Users } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { formatCurrency, formatPercentage } from "@/utils/formatters";
import { ReportHeader } from "./ReportHeader";

export function LoanPortfolioReport({ reportData, dateRange, setDateRange }) {
  if (!reportData) return null;

  const { portfolio_overview, loan_status, key_metrics, loan_types } =
    reportData;

  const statusData = [
    { name: "Current", value: loan_status.current.count, color: "#10b981" },
    { name: "Past Due", value: loan_status.past_due.count, color: "#f59e0b" },
    { name: "Overdue", value: loan_status.overdue.count, color: "#ef4444" },
    {
      name: "Completed",
      value: loan_status.completed.count,
      color: "#3b82f6",
    },
  ];

  return (
    <div className="space-y-6">
      <ReportHeader
        title="Loan Portfolio Analysis"
        description={`Portfolio performance as of ${dateRange.end_date}`}
        dateRange={dateRange}
        setDateRange={setDateRange}
      />

      {/* Portfolio Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <CreditCard className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Total Outstanding
              </p>
              <p className="text-xl font-semibold text-gray-900 dark:text-white">
                {formatCurrency(portfolio_overview.total_outstanding)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Collection Rate
              </p>
              <p className="text-xl font-semibold text-gray-900 dark:text-white">
                {formatPercentage(key_metrics.collection_rate)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg">
              <Scale className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Portfolio at Risk
              </p>
              <p className="text-xl font-semibold text-gray-900 dark:text-white">
                {formatPercentage(key_metrics.portfolio_at_risk)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
              <Users className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Active Loans
              </p>
              <p className="text-xl font-semibold text-gray-900 dark:text-white">
                {portfolio_overview.total_loans}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Loan Status Distribution */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Loan Status Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Loan Types */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Loan Types
          </h3>
          <div className="space-y-4">
            {Object.entries(loan_types).map(([type, data]) => (
              <div key={type} className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {type}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {data.count} loans
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-gray-900 dark:text-white">
                    {formatCurrency(data.outstanding_amount)}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Outstanding
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
