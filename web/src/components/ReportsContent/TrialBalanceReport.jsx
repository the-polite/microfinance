import { formatCurrency } from "@/utils/formatters";
import { ReportHeader } from "./ReportHeader";

export function TrialBalanceReport({ reportData, dateRange, setDateRange }) {
  if (!reportData) return null;

  const { trial_balance, summary, by_type } = reportData;

  return (
    <div className="space-y-6">
      <ReportHeader
        title="Trial Balance"
        description={`As of ${dateRange.end_date} - Verify that debits equal credits`}
        dateRange={dateRange}
        setDateRange={setDateRange}
      />

      {/* Summary Card */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(summary.total_debits)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Total Debits
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(summary.total_credits)}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Total Credits
            </div>
          </div>
          <div className="text-center">
            <div
              className={`text-2xl font-bold ${
                summary.is_balanced ? "text-green-600" : "text-red-600"
              }`}
            >
              {summary.is_balanced ? "BALANCED" : "OUT OF BALANCE"}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Difference: {formatCurrency(summary.difference)}
            </div>
          </div>
        </div>
      </div>

      {/* Trial Balance Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Account Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Account Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Debit
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Credit
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Balance
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {trial_balance.map((account, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                    {account.account_code}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {account.account_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    {account.account_type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900 dark:text-white">
                    {parseFloat(account.total_debits) > 0
                      ? formatCurrency(account.total_debits)
                      : "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900 dark:text-white">
                    {parseFloat(account.total_credits) > 0
                      ? formatCurrency(account.total_credits)
                      : "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-gray-900 dark:text-white">
                    {formatCurrency(account.balance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
