import { TrendingUp, DollarSign, Calculator, BarChart3 } from "lucide-react";
import { formatCurrency, formatPercentage } from "@/utils/formatters";
import { ReportHeader } from "./ReportHeader";

export function ProfitLossReport({ reportData, dateRange, setDateRange }) {
  if (!reportData) return null;

  const { income, expenses, summary } = reportData;

  // Safe access with defaults
  const totalIncome = summary?.total_income || 0;
  const totalExpenses = summary?.total_expenses || 0;
  const netIncome = summary?.net_income || 0;
  const netProfitMargin = summary?.net_profit_margin || 0;

  return (
    <div className="space-y-6">
      <ReportHeader
        title="Profit & Loss Statement"
        description={`For the period ${dateRange.start_date} to ${dateRange.end_date}`}
        dateRange={dateRange}
        setDateRange={setDateRange}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Total Income
              </p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {formatCurrency(totalIncome)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg">
              <DollarSign className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Total Expenses
              </p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {formatCurrency(totalExpenses)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div
              className={`p-2 rounded-lg ${netIncome >= 0 ? "bg-green-100 dark:bg-green-900/20" : "bg-red-100 dark:bg-red-900/20"}`}
            >
              <Calculator
                className={`h-6 w-6 ${netIncome >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}
              />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Net Income
              </p>
              <p
                className={`text-2xl font-semibold ${netIncome >= 0 ? "text-green-600" : "text-red-600"}`}
              >
                {formatCurrency(netIncome)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <BarChart3 className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Profit Margin
              </p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {formatPercentage(netProfitMargin)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Income and Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Income
            </h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">
                  Interest Income
                </h4>
                <div className="mt-2 space-y-2">
                  {(income?.categories?.interest_income?.accounts || []).map(
                    (account, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">
                          {account.account_name}
                        </span>
                        <span className="text-gray-900 dark:text-white">
                          {formatCurrency(account.amount)}
                        </span>
                      </div>
                    ),
                  )}
                  <div className="flex justify-between text-sm font-medium pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span>Subtotal</span>
                    <span>
                      {formatCurrency(
                        income?.categories?.interest_income?.total || 0,
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">
                  Fee Income
                </h4>
                <div className="mt-2 space-y-2">
                  {(income?.categories?.fee_income?.accounts || []).map(
                    (account, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">
                          {account.account_name}
                        </span>
                        <span className="text-gray-900 dark:text-white">
                          {formatCurrency(account.amount)}
                        </span>
                      </div>
                    ),
                  )}
                  <div className="flex justify-between text-sm font-medium pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span>Subtotal</span>
                    <span>
                      {formatCurrency(
                        income?.categories?.fee_income?.total || 0,
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between text-lg font-bold pt-4 border-t-2 border-gray-200 dark:border-gray-700">
                <span>Total Income</span>
                <span className="text-green-600">
                  {formatCurrency(income?.total || 0)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Expenses Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Expenses
            </h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">
                  Operating Expenses
                </h4>
                <div className="mt-2 space-y-2">
                  {(
                    expenses?.categories?.operating_expenses?.accounts || []
                  ).map((account, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">
                        {account.account_name}
                      </span>
                      <span className="text-gray-900 dark:text-white">
                        {formatCurrency(account.amount)}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between text-sm font-medium pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span>Subtotal</span>
                    <span>
                      {formatCurrency(
                        expenses?.categories?.operating_expenses?.total || 0,
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">
                  Interest Expenses
                </h4>
                <div className="mt-2 space-y-2">
                  {(
                    expenses?.categories?.interest_expenses?.accounts || []
                  ).map((account, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">
                        {account.account_name}
                      </span>
                      <span className="text-gray-900 dark:text-white">
                        {formatCurrency(account.amount)}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between text-sm font-medium pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span>Subtotal</span>
                    <span>
                      {formatCurrency(
                        expenses?.categories?.interest_expenses?.total || 0,
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between text-lg font-bold pt-4 border-t-2 border-gray-200 dark:border-gray-700">
                <span>Total Expenses</span>
                <span className="text-red-600">
                  {formatCurrency(expenses?.total || 0)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
