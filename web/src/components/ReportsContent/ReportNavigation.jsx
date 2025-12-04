import { Scale, TrendingUp, FileText, BarChart3 } from "lucide-react";

export function ReportNavigation({ activeReport, setActiveReport }) {
  return (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
      <div className="flex flex-wrap gap-4">
        <button
          onClick={() => setActiveReport("trial-balance")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeReport === "trial-balance"
              ? "bg-blue-600 text-white"
              : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
          }`}
        >
          <Scale size={16} className="inline mr-2" />
          Trial Balance
        </button>
        <button
          onClick={() => setActiveReport("profit-loss")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeReport === "profit-loss"
              ? "bg-blue-600 text-white"
              : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
          }`}
        >
          <TrendingUp size={16} className="inline mr-2" />
          Profit & Loss
        </button>
        <button
          onClick={() => setActiveReport("balance-sheet")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeReport === "balance-sheet"
              ? "bg-blue-600 text-white"
              : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
          }`}
        >
          <FileText size={16} className="inline mr-2" />
          Balance Sheet
        </button>
        <button
          onClick={() => setActiveReport("loan-portfolio")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeReport === "loan-portfolio"
              ? "bg-blue-600 text-white"
              : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
          }`}
        >
          <BarChart3 size={16} className="inline mr-2" />
          Loan Portfolio
        </button>
      </div>
    </div>
  );
}
