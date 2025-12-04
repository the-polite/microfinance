import { useState } from "react";
import { Menu } from "lucide-react";
import { useReportData } from "@/hooks/useReportData";
import { ReportNavigation } from "./ReportsContent/ReportNavigation";
import { LoadingState } from "./ReportsContent/LoadingState";
import { TrialBalanceReport } from "./ReportsContent/TrialBalanceReport";
import { ProfitLossReport } from "./ReportsContent/ProfitLossReport";
import { BalanceSheetReport } from "./ReportsContent/BalanceSheetReport";
import { LoanPortfolioReport } from "./ReportsContent/LoanPortfolioReport";

export default function ReportsContent({
  sidebarOpen,
  setSidebarOpen,
  rightSidebarOpen,
  setRightSidebarOpen,
}) {
  const [activeReport, setActiveReport] = useState("trial-balance");
  const [dateRange, setDateRange] = useState({
    start_date: "2024-01-01",
    end_date: new Date().toISOString().split("T")[0],
  });

  const { reportData, loading } = useReportData(activeReport, dateRange);

  const renderReport = () => {
    if (loading) {
      return <LoadingState />;
    }

    switch (activeReport) {
      case "trial-balance":
        return (
          <TrialBalanceReport
            reportData={reportData}
            dateRange={dateRange}
            setDateRange={setDateRange}
          />
        );
      case "profit-loss":
        return (
          <ProfitLossReport
            reportData={reportData}
            dateRange={dateRange}
            setDateRange={setDateRange}
          />
        );
      case "balance-sheet":
        return (
          <BalanceSheetReport
            reportData={reportData}
            dateRange={dateRange}
            setDateRange={setDateRange}
          />
        );
      case "loan-portfolio":
        return (
          <LoanPortfolioReport
            reportData={reportData}
            dateRange={dateRange}
            setDateRange={setDateRange}
          />
        );
      default:
        return (
          <TrialBalanceReport
            reportData={reportData}
            dateRange={dateRange}
            setDateRange={setDateRange}
          />
        );
    }
  };

  return (
    <div className="flex-1 bg-gray-50 dark:bg-gray-900 h-full overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 sm:p-6 flex-shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                Reports & Analytics
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Financial reports and business intelligence
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Report Navigation */}
      <ReportNavigation
        activeReport={activeReport}
        setActiveReport={setActiveReport}
      />

      {/* Report Content */}
      <div className="p-6">{renderReport()}</div>
    </div>
  );
}
