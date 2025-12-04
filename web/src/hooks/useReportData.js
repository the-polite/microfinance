import { useState, useEffect } from "react";

export function useReportData(activeReport, dateRange) {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchReportData();
  }, [activeReport, dateRange]);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      let endpoint = "";
      let params = new URLSearchParams();

      switch (activeReport) {
        case "trial-balance":
          endpoint = "/api/reports/trial-balance";
          params.append("start_date", dateRange.start_date);
          params.append("end_date", dateRange.end_date);
          break;
        case "profit-loss":
          endpoint = "/api/reports/profit-loss";
          params.append("start_date", dateRange.start_date);
          params.append("end_date", dateRange.end_date);
          break;
        case "balance-sheet":
          endpoint = "/api/reports/balance-sheet";
          params.append("as_of_date", dateRange.end_date);
          break;
        case "loan-portfolio":
          endpoint = "/api/reports/loan-portfolio";
          params.append("as_of_date", dateRange.end_date);
          break;
        default:
          return;
      }

      const response = await fetch(`${endpoint}?${params}`);
      if (response.ok) {
        const data = await response.json();
        setReportData(data);
      }
    } catch (error) {
      console.error("Error fetching report data:", error);
    } finally {
      setLoading(false);
    }
  };

  return { reportData, loading };
}
