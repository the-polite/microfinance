import { formatCurrency, formatPercentage } from "@/utils/formatters";
import { ReportHeader } from "./ReportHeader";

export function BalanceSheetReport({ reportData, dateRange, setDateRange }) {
  if (!reportData) return null;

  const { assets, liabilities, equity, summary, financial_ratios } = reportData;

  return (
    <div className="space-y-6">
      <ReportHeader
        title="Balance Sheet"
        description={`As of ${dateRange.end_date} - Statement of financial position`}
        dateRange={dateRange}
        setDateRange={setDateRange}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(summary.total_assets)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Total Assets
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(summary.total_liabilities)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Total Liabilities
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(summary.total_equity)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Total Equity
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="text-center">
            <div
              className={`text-2xl font-bold ${summary.is_balanced ? "text-green-600" : "text-red-600"}`}
            >
              {summary.is_balanced ? "BALANCED" : "UNBALANCED"}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Balance Check
            </div>
          </div>
        </div>
      </div>

      {/* Balance Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Assets */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Assets
            </h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Current Assets
                </h4>
                {assets.current_assets.accounts.map((account, index) => (
                  <div
                    key={index}
                    className="flex justify-between text-sm py-1"
                  >
                    <span className="text-gray-600 dark:text-gray-400">
                      {account.account_name}
                    </span>
                    <span className="text-gray-900 dark:text-white">
                      {formatCurrency(account.balance)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between text-sm font-medium pt-2 border-t border-gray-200">
                  <span>Total Current Assets</span>
                  <span>{formatCurrency(assets.current_assets.total)}</span>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Fixed Assets
                </h4>
                {assets.fixed_assets.accounts.map((account, index) => (
                  <div
                    key={index}
                    className="flex justify-between text-sm py-1"
                  >
                    <span className="text-gray-600 dark:text-gray-400">
                      {account.account_name}
                    </span>
                    <span className="text-gray-900 dark:text-white">
                      {formatCurrency(account.balance)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between text-sm font-medium pt-2 border-t border-gray-200">
                  <span>Total Fixed Assets</span>
                  <span>{formatCurrency(assets.fixed_assets.total)}</span>
                </div>
              </div>

              <div className="flex justify-between text-lg font-bold pt-4 border-t-2 border-gray-200">
                <span>TOTAL ASSETS</span>
                <span className="text-blue-600">
                  {formatCurrency(assets.total)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Liabilities & Equity */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Liabilities & Equity
            </h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Current Liabilities
                </h4>
                {liabilities.current_liabilities.accounts.map(
                  (account, index) => (
                    <div
                      key={index}
                      className="flex justify-between text-sm py-1"
                    >
                      <span className="text-gray-600 dark:text-gray-400">
                        {account.account_name}
                      </span>
                      <span className="text-gray-900 dark:text-white">
                        {formatCurrency(account.balance)}
                      </span>
                    </div>
                  ),
                )}
                <div className="flex justify-between text-sm font-medium pt-2 border-t border-gray-200">
                  <span>Total Current Liabilities</span>
                  <span>
                    {formatCurrency(liabilities.current_liabilities.total)}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Long-term Liabilities
                </h4>
                {liabilities.long_term_liabilities.accounts.map(
                  (account, index) => (
                    <div
                      key={index}
                      className="flex justify-between text-sm py-1"
                    >
                      <span className="text-gray-600 dark:text-gray-400">
                        {account.account_name}
                      </span>
                      <span className="text-gray-900 dark:text-white">
                        {formatCurrency(account.balance)}
                      </span>
                    </div>
                  ),
                )}
                <div className="flex justify-between text-sm font-medium pt-2 border-t border-gray-200">
                  <span>Total Long-term Liabilities</span>
                  <span>
                    {formatCurrency(liabilities.long_term_liabilities.total)}
                  </span>
                </div>
              </div>

              <div className="flex justify-between text-base font-medium pt-2 border-t border-gray-200">
                <span>TOTAL LIABILITIES</span>
                <span className="text-red-600">
                  {formatCurrency(liabilities.total)}
                </span>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                  Equity
                </h4>
                {equity.equity_accounts.map((account, index) => (
                  <div
                    key={index}
                    className="flex justify-between text-sm py-1"
                  >
                    <span className="text-gray-600 dark:text-gray-400">
                      {account.account_name}
                    </span>
                    <span className="text-gray-900 dark:text-white">
                      {formatCurrency(account.balance)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between text-sm py-1">
                  <span className="text-gray-600 dark:text-gray-400">
                    Retained Earnings (Net Income)
                  </span>
                  <span className="text-gray-900 dark:text-white">
                    {formatCurrency(equity.net_income)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-medium pt-2 border-t border-gray-200">
                  <span>TOTAL EQUITY</span>
                  <span className="text-green-600">
                    {formatCurrency(equity.total)}
                  </span>
                </div>
              </div>

              <div className="flex justify-between text-lg font-bold pt-4 border-t-2 border-gray-200">
                <span>TOTAL LIAB. & EQUITY</span>
                <span>
                  {formatCurrency(summary.total_liabilities_and_equity)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Ratios */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Key Financial Ratios
          </h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(financial_ratios.working_capital)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Working Capital
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {financial_ratios.current_ratio.toFixed(2)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Current Ratio
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {financial_ratios.debt_to_equity_ratio.toFixed(2)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Debt-to-Equity
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatPercentage(financial_ratios.equity_ratio)}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Equity Ratio
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
