import { useState, useEffect } from "react";
import {
  ArrowUpRight,
  ArrowDownRight,
  ChevronDown,
  Filter,
  Search,
  Bell,
  Menu,
  Plus,
  DollarSign,
  Users,
  CreditCard,
  PiggyBank,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

export default function MicrofinanceDashboardContent({
  sidebarOpen,
  setSidebarOpen,
  rightSidebarOpen,
  setRightSidebarOpen,
}) {
  const [selectedPeriod, setSelectedPeriod] = useState("Month");
  const [dashboardData, setDashboardData] = useState({
    totalLoansOutstanding: 0,
    totalSavingsBalance: 0,
    activeCustomers: 0,
    monthlyCollections: 0,
    recentTransactions: [],
    loanPerformance: [],
  });
  const [loading, setLoading] = useState(true);

  // Sample data for the analytics chart
  const analyticsData = [
    { name: "Jan", disbursed: 2500000, collected: 2100000 },
    { name: "Feb", disbursed: 2800000, collected: 2300000 },
    { name: "Mar", disbursed: 2200000, collected: 2400000 },
    { name: "Apr", disbursed: 3200000, collected: 2800000 },
    { name: "May", disbursed: 2900000, collected: 2600000 },
    { name: "Jun", disbursed: 3500000, collected: 3100000 },
    { name: "Jul", disbursed: 4200000, collected: 3500000 },
    { name: "Aug", disbursed: 3800000, collected: 3200000 },
    { name: "Sep", disbursed: 4100000, collected: 3800000 },
    { name: "Oct", disbursed: 4500000, collected: 4000000 },
    { name: "Nov", disbursed: 4800000, collected: 4200000 },
    { name: "Dec", disbursed: 5200000, collected: 4800000 },
  ];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch("/api/dashboard/overview");
      if (!response.ok) {
        throw new Error(`Dashboard data fetch failed: ${response.status}`);
      }
      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      // Use fallback data for now
      setDashboardData({
        totalLoansOutstanding: 1396520.0,
        totalSavingsBalance: 450000.0,
        activeCustomers: 3,
        monthlyCollections: 92725.0,
        recentTransactions: [
          {
            id: 1,
            type: "Loan Payment",
            customer: "Adebayo Johnson",
            amount: 45652.0,
            date: "2024-01-15",
            status: "Completed",
          },
          {
            id: 2,
            type: "Savings Deposit",
            customer: "Fatima Aliyu",
            amount: 50000.0,
            date: "2024-01-14",
            status: "Completed",
          },
          {
            id: 3,
            type: "Bill Payment",
            customer: "Chinedu Okafor",
            amount: 2500.0,
            date: "2024-01-14",
            status: "Pending",
          },
        ],
        loanPerformance: [
          { status: "Current", count: 2, amount: 1396520 },
          { status: "Overdue", count: 0, amount: 0 },
          { status: "Defaulted", count: 0, amount: 0 },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  const TrendPill = ({ type, value, className = "" }) => (
    <div
      className={`
      inline-flex items-center px-3 sm:px-5 py-1 rounded-full text-xs sm:text-sm font-medium
      ${
        type === "up"
          ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
          : "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"
      }
      ${className}
    `}
    >
      {type === "up" ? (
        <ArrowUpRight size={14} className="mr-1" />
      ) : (
        <ArrowDownRight size={14} className="mr-1" />
      )}
      <span className="whitespace-nowrap">{value}</span>
    </div>
  );

  const StatusBadge = ({ status }) => (
    <div
      className={`
      inline-flex items-center px-3 sm:px-5 py-1 rounded-full text-xs sm:text-sm font-medium
      ${
        status === "Completed"
          ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
          : status === "Pending"
            ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400"
            : "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"
      }
    `}
    >
      {status}
    </div>
  );

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex-1 bg-gray-50 dark:bg-gray-900 h-full overflow-y-auto flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Loading dashboard data...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gray-50 dark:bg-gray-900 h-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      {/* Overview Header */}
      <div className="sticky top-0 z-40 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 sm:p-6 flex-shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Mobile menu button */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Manage your microfinance operations in one place
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4">
            <button className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-600">
              <Search size={18} className="text-gray-600 dark:text-gray-400" />
            </button>
            <button className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-600">
              <Bell size={18} className="text-gray-600 dark:text-gray-400" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
            </button>
            <button className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-600 text-white flex items-center justify-center hover:bg-gray-700">
              <span className="text-xs font-medium">A</span>
            </button>
            {/* Mobile right sidebar toggle */}
            <button
              onClick={() => setRightSidebarOpen(!rightSidebarOpen)}
              className="xl:hidden w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-600"
            >
              <Menu size={18} className="text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-3 sm:p-4 lg:p-6 max-w-full overflow-x-hidden">
        <div className="space-y-6 sm:space-y-8 lg:space-y-12">
          {/* KPI Bar */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 lg:p-10 border border-gray-200 dark:border-gray-700">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-0 sm:divide-x sm:divide-gray-200 dark:sm:divide-gray-700">
              <div className="sm:pr-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <CreditCard
                        size={24}
                        className="text-blue-600 dark:text-blue-400 mr-2"
                      />
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        Total Loans Outstanding
                      </p>
                    </div>
                    <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mt-1">
                      {formatCurrency(dashboardData.totalLoansOutstanding)}
                    </p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                      Active loans:{" "}
                      {dashboardData.loanPerformance.reduce(
                        (sum, item) => sum + item.count,
                        0,
                      )}
                    </p>
                  </div>
                  <div className="flex sm:block">
                    <TrendPill type="up" value="12.5%" />
                  </div>
                </div>
              </div>
              <div className="sm:px-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <PiggyBank
                        size={24}
                        className="text-green-600 dark:text-green-400 mr-2"
                      />
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        Total Savings Balance
                      </p>
                    </div>
                    <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mt-1">
                      {formatCurrency(dashboardData.totalSavingsBalance)}
                    </p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                      Average:{" "}
                      {formatCurrency(
                        dashboardData.totalSavingsBalance /
                          Math.max(dashboardData.activeCustomers, 1),
                      )}
                    </p>
                  </div>
                  <div className="flex sm:block">
                    <TrendPill type="up" value="8.3%" />
                  </div>
                </div>
              </div>
              <div className="sm:px-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <Users
                        size={24}
                        className="text-purple-600 dark:text-purple-400 mr-2"
                      />
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        Active Customers
                      </p>
                    </div>
                    <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mt-1">
                      {dashboardData.activeCustomers}
                    </p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                      Total registered customers
                    </p>
                  </div>
                  <div className="flex sm:block">
                    <TrendPill type="up" value="15.2%" />
                  </div>
                </div>
              </div>
              <div className="sm:pl-8">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <DollarSign
                        size={24}
                        className="text-orange-600 dark:text-orange-400 mr-2"
                      />
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        Monthly Collections
                      </p>
                    </div>
                    <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mt-1">
                      {formatCurrency(dashboardData.monthlyCollections)}
                    </p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                      Collection rate: 98.5%
                    </p>
                  </div>
                  <div className="flex sm:block">
                    <TrendPill type="up" value="5.7%" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Analytics Report */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 lg:p-10 border border-gray-200 dark:border-gray-700">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Loan Disbursement vs Collections
              </h2>
              <button className="inline-flex items-center px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600">
                <span className="text-gray-700 dark:text-gray-300 mr-2">
                  {selectedPeriod}
                </span>
                <ChevronDown
                  size={16}
                  className="text-gray-600 dark:text-gray-400"
                />
              </button>
            </div>

            {/* Chart Area */}
            <div className="h-[250px] sm:h-[350px] lg:h-[400px] rounded-lg p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analyticsData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#6b7280", fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#6b7280", fontSize: 12 }}
                    tickFormatter={(value) =>
                      `₦${(value / 1000000).toFixed(1)}M`
                    }
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                    formatter={(value, name) => [
                      formatCurrency(value),
                      name === "disbursed" ? "Disbursed" : "Collected",
                    ]}
                  />
                  <Bar dataKey="disbursed" fill="#3b82f6" name="disbursed" />
                  <Bar dataKey="collected" fill="#10b981" name="collected" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Transactions Table */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 lg:p-10 border border-gray-200 dark:border-gray-700">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Recent Transactions
              </h2>
              <div className="flex items-center space-x-2">
                <button className="inline-flex items-center px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600">
                  <Filter
                    size={16}
                    className="text-gray-600 dark:text-gray-400 mr-2"
                  />
                  <span className="text-gray-700 dark:text-gray-300">
                    Filter
                  </span>
                </button>
                <button className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white">
                  <Plus size={16} className="mr-2" />
                  <span>New Transaction</span>
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="inline-block min-w-full align-middle">
                <div className="overflow-hidden">
                  {/* Header */}
                  <div className="flex items-center py-3 sm:py-4 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex-1 text-left px-4 sm:px-0 text-gray-600 dark:text-gray-400 text-sm font-medium">
                      Type
                    </div>
                    <div className="flex-1 text-left px-4 sm:px-0 text-gray-600 dark:text-gray-400 text-sm font-medium">
                      Customer
                    </div>
                    <div className="flex-1 text-left px-4 sm:px-0 text-gray-600 dark:text-gray-400 text-sm font-medium">
                      Date
                    </div>
                    <div className="w-32 text-right px-4 sm:px-0 text-gray-600 dark:text-gray-400 text-sm font-medium">
                      Amount
                    </div>
                    <div className="w-32 text-left px-4 sm:px-0 ml-8 text-gray-600 dark:text-gray-400 text-sm font-medium">
                      Status
                    </div>
                  </div>

                  {/* Rows */}
                  {dashboardData.recentTransactions.map(
                    (transaction, index) => (
                      <div
                        key={index}
                        className="flex items-center py-3 sm:py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                      >
                        <div className="flex-1 px-4 sm:px-0 text-gray-900 dark:text-white font-medium">
                          {transaction.type}
                        </div>
                        <div className="flex-1 px-4 sm:px-0 text-gray-900 dark:text-white font-medium">
                          {transaction.customer}
                        </div>
                        <div className="flex-1 px-4 sm:px-0 text-gray-900 dark:text-white font-medium">
                          {transaction.date}
                        </div>
                        <div className="w-32 px-4 sm:px-0 text-right text-gray-900 dark:text-white font-semibold">
                          {formatCurrency(transaction.amount)}
                        </div>
                        <div className="w-32 px-4 sm:px-0 ml-8">
                          <StatusBadge status={transaction.status} />
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
