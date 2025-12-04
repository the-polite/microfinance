import { useState, useEffect } from "react";
import {
  Menu,
  Search,
  Bell,
  Plus,
  RefreshCw,
  Calendar,
  DollarSign,
  Users,
  CreditCard,
  PiggyBank,
  Edit,
  Trash2,
  Play,
  Pause,
  Clock,
} from "lucide-react";

export default function AutoDebitContent({
  sidebarOpen,
  setSidebarOpen,
  rightSidebarOpen,
  setRightSidebarOpen,
}) {
  const [schedules, setSchedules] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [autoDebitForm, setAutoDebitForm] = useState({
    customerId: "",
    sourceAccountId: "",
    targetType: "savings",
    targetId: "",
    amount: "",
    frequency: "monthly",
    debitDay: "1",
  });

  const frequencies = [
    { value: "daily", label: "Daily" },
    { value: "weekly", label: "Weekly" },
    { value: "monthly", label: "Monthly" },
  ];

  useEffect(() => {
    fetchAutoDebitSchedules();
    fetchCustomers();
    fetchAccounts();
    fetchLoans();
  }, []);

  const fetchAutoDebitSchedules = async () => {
    try {
      const response = await fetch("/api/auto-debit/schedules");
      if (!response.ok) {
        throw new Error(`Failed to fetch schedules: ${response.status}`);
      }
      const data = await response.json();
      setSchedules(data.schedules || []);
    } catch (error) {
      console.error("Error fetching auto debit schedules:", error);
      // Fallback data
      setSchedules([
        {
          id: 1,
          schedule_id: "ADS001",
          customer_name: "Adebayo Johnson",
          source_account_number: "SAV001234567",
          target_type: "savings",
          target_name: "Regular Savings",
          amount: 5000.0,
          frequency: "monthly",
          debit_day: 15,
          next_debit_date: "2024-02-15",
          status: "active",
          created_at: "2024-01-01",
        },
        {
          id: 2,
          schedule_id: "ADS002",
          customer_name: "Chinedu Okafor",
          source_account_number: "SAV003456789",
          target_type: "loan",
          target_name: "Personal Loan - LN001234567",
          amount: 3000.0,
          frequency: "monthly",
          debit_day: 10,
          next_debit_date: "2024-02-10",
          status: "active",
          created_at: "2024-01-01",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await fetch("/api/customers");
      if (!response.ok) {
        throw new Error(`Failed to fetch customers: ${response.status}`);
      }
      const data = await response.json();
      setCustomers(data.customers || []);
    } catch (error) {
      console.error("Error fetching customers:", error);
      setCustomers([
        { id: 1, first_name: "Adebayo", last_name: "Johnson" },
        { id: 2, first_name: "Fatima", last_name: "Aliyu" },
        { id: 3, first_name: "Chinedu", last_name: "Okafor" },
      ]);
    }
  };

  const fetchAccounts = async () => {
    try {
      const response = await fetch("/api/savings/accounts");
      if (!response.ok) {
        throw new Error(`Failed to fetch accounts: ${response.status}`);
      }
      const data = await response.json();
      setAccounts(data.accounts || []);
    } catch (error) {
      console.error("Error fetching accounts:", error);
      setAccounts([
        { id: 1, account_number: "SAV001234567", customer_id: 1 },
        { id: 2, account_number: "SAV002345678", customer_id: 2 },
        { id: 3, account_number: "SAV003456789", customer_id: 3 },
      ]);
    }
  };

  const fetchLoans = async () => {
    try {
      const response = await fetch("/api/loans");
      if (!response.ok) {
        throw new Error(`Failed to fetch loans: ${response.status}`);
      }
      const data = await response.json();
      setLoans(data.loans || []);
    } catch (error) {
      console.error("Error fetching loans:", error);
      setLoans([
        {
          id: 1,
          loan_id: "LN001234567",
          customer_id: 1,
          loan_type: "Personal Loan",
        },
        {
          id: 2,
          loan_id: "LN002345678",
          customer_id: 2,
          loan_type: "Business Loan",
        },
      ]);
    }
  };

  const handleCreateAutoDebit = async (e) => {
    e.preventDefault();

    if (
      !autoDebitForm.customerId ||
      !autoDebitForm.sourceAccountId ||
      !autoDebitForm.amount
    ) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      const response = await fetch("/api/auto-debit/schedules", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerId: parseInt(autoDebitForm.customerId),
          sourceAccountId: parseInt(autoDebitForm.sourceAccountId),
          targetType: autoDebitForm.targetType,
          targetId: parseInt(
            autoDebitForm.targetId || autoDebitForm.sourceAccountId,
          ),
          amount: parseFloat(autoDebitForm.amount),
          frequency: autoDebitForm.frequency,
          debitDay: parseInt(autoDebitForm.debitDay),
        }),
      });

      if (!response.ok) {
        throw new Error(`Auto debit creation failed: ${response.status}`);
      }

      const result = await response.json();
      alert("Auto debit schedule created successfully!");

      // Reset form
      setAutoDebitForm({
        customerId: "",
        sourceAccountId: "",
        targetType: "savings",
        targetId: "",
        amount: "",
        frequency: "monthly",
        debitDay: "1",
      });

      setShowCreateForm(false);
      fetchAutoDebitSchedules();
    } catch (error) {
      console.error("Error creating auto debit:", error);
      alert("Auto debit creation failed. Please try again.");
    }
  };

  const handleToggleSchedule = async (scheduleId, currentStatus) => {
    try {
      const newStatus = currentStatus === "active" ? "paused" : "active";
      const response = await fetch(
        `/api/auto-debit/schedules/${scheduleId}/toggle`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        },
      );

      if (!response.ok) {
        throw new Error(`Failed to toggle schedule: ${response.status}`);
      }

      fetchAutoDebitSchedules();
    } catch (error) {
      console.error("Error toggling schedule:", error);
      alert("Failed to toggle schedule. Please try again.");
    }
  };

  const StatusBadge = ({ status }) => (
    <div
      className={`
      inline-flex items-center px-3 sm:px-5 py-1 rounded-full text-xs sm:text-sm font-medium
      ${
        status === "active"
          ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
          : status === "paused"
            ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400"
            : "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"
      }
    `}
    >
      {status === "active"
        ? "Active"
        : status === "paused"
          ? "Paused"
          : "Inactive"}
    </div>
  );

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const getFilteredOptions = () => {
    if (!autoDebitForm.customerId) return [];

    if (autoDebitForm.targetType === "loan") {
      return loans.filter(
        (loan) => loan.customer_id == autoDebitForm.customerId,
      );
    } else {
      return accounts.filter(
        (account) => account.customer_id == autoDebitForm.customerId,
      );
    }
  };

  return (
    <div className="flex-1 bg-gray-50 dark:bg-gray-900 h-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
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
                Auto Debit Management
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Setup and manage automatic debits for loans and savings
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
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <RefreshCw
                    size={24}
                    className="text-blue-600 dark:text-blue-400"
                  />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Active Schedules
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {schedules.filter((s) => s.status === "active").length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                  <DollarSign
                    size={24}
                    className="text-green-600 dark:text-green-400"
                  />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Monthly Total
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(
                      schedules
                        .filter(
                          (s) =>
                            s.status === "active" && s.frequency === "monthly",
                        )
                        .reduce((sum, s) => sum + s.amount, 0),
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                  <CreditCard
                    size={24}
                    className="text-purple-600 dark:text-purple-400"
                  />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Loan Auto-Debits
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {schedules.filter((s) => s.target_type === "loan").length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                  <PiggyBank
                    size={24}
                    className="text-orange-600 dark:text-orange-400"
                  />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Savings Auto-Debits
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {
                      schedules.filter((s) => s.target_type === "savings")
                        .length
                    }
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Auto Debit Schedules Table */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 lg:p-10 border border-gray-200 dark:border-gray-700">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Auto Debit Schedules
              </h2>
              <button
                onClick={() => setShowCreateForm(true)}
                className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Plus size={16} className="mr-2" />
                <span>Create Schedule</span>
              </button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="inline-block min-w-full align-middle">
                <div className="overflow-hidden">
                  {/* Header */}
                  <div className="flex items-center py-3 sm:py-4 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex-1 text-left px-4 sm:px-0 text-gray-600 dark:text-gray-400 text-sm font-medium">
                      Customer
                    </div>
                    <div className="flex-1 text-left px-4 sm:px-0 text-gray-600 dark:text-gray-400 text-sm font-medium">
                      Target
                    </div>
                    <div className="w-32 text-left px-4 sm:px-0 text-gray-600 dark:text-gray-400 text-sm font-medium">
                      Amount
                    </div>
                    <div className="w-32 text-left px-4 sm:px-0 text-gray-600 dark:text-gray-400 text-sm font-medium">
                      Frequency
                    </div>
                    <div className="w-32 text-left px-4 sm:px-0 text-gray-600 dark:text-gray-400 text-sm font-medium">
                      Next Debit
                    </div>
                    <div className="w-32 text-left px-4 sm:px-0 text-gray-600 dark:text-gray-400 text-sm font-medium">
                      Status
                    </div>
                    <div className="w-32 text-right px-4 sm:px-0 text-gray-600 dark:text-gray-400 text-sm font-medium">
                      Actions
                    </div>
                  </div>

                  {/* Rows */}
                  {loading ? (
                    <div className="py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    </div>
                  ) : schedules.length > 0 ? (
                    schedules.map((schedule, index) => (
                      <div
                        key={index}
                        className="flex items-center py-3 sm:py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                      >
                        <div className="flex-1 px-4 sm:px-0">
                          <p className="text-gray-900 dark:text-white font-medium">
                            {schedule.customer_name}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {schedule.source_account_number}
                          </p>
                        </div>
                        <div className="flex-1 px-4 sm:px-0">
                          <p className="text-gray-900 dark:text-white font-medium">
                            {schedule.target_name}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                            {schedule.target_type}
                          </p>
                        </div>
                        <div className="w-32 px-4 sm:px-0 text-gray-900 dark:text-white font-semibold">
                          {formatCurrency(schedule.amount)}
                        </div>
                        <div className="w-32 px-4 sm:px-0 text-gray-900 dark:text-white">
                          <p className="capitalize">{schedule.frequency}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Day {schedule.debit_day}
                          </p>
                        </div>
                        <div className="w-32 px-4 sm:px-0">
                          <div className="flex items-center text-gray-900 dark:text-white">
                            <Clock size={16} className="mr-1 text-gray-400" />
                            {schedule.next_debit_date}
                          </div>
                        </div>
                        <div className="w-32 px-4 sm:px-0">
                          <StatusBadge status={schedule.status} />
                        </div>
                        <div className="w-32 px-4 sm:px-0 text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() =>
                                handleToggleSchedule(
                                  schedule.id,
                                  schedule.status,
                                )
                              }
                              className={`p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 ${
                                schedule.status === "active"
                                  ? "text-yellow-600 dark:text-yellow-400"
                                  : "text-green-600 dark:text-green-400"
                              }`}
                              title={
                                schedule.status === "active"
                                  ? "Pause"
                                  : "Resume"
                              }
                            >
                              {schedule.status === "active" ? (
                                <Pause size={16} />
                              ) : (
                                <Play size={16} />
                              )}
                            </button>
                            <button
                              className="p-1 text-blue-600 dark:text-blue-400 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
                              title="Edit"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              className="p-1 text-red-600 dark:text-red-400 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <RefreshCw
                        size={48}
                        className="mx-auto text-gray-300 dark:text-gray-600 mb-4"
                      />
                      <p className="text-gray-500 dark:text-gray-400">
                        No auto debit schedules
                      </p>
                      <p className="text-sm text-gray-400 dark:text-gray-500">
                        Create your first schedule to get started
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Auto Debit Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Create Auto Debit Schedule
            </h3>

            <form onSubmit={handleCreateAutoDebit} className="space-y-4">
              {/* Customer Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Customer
                </label>
                <select
                  value={autoDebitForm.customerId}
                  onChange={(e) =>
                    setAutoDebitForm({
                      ...autoDebitForm,
                      customerId: e.target.value,
                      sourceAccountId: "",
                      targetId: "",
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select customer</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.first_name} {customer.last_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Source Account */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Source Account
                </label>
                <select
                  value={autoDebitForm.sourceAccountId}
                  onChange={(e) =>
                    setAutoDebitForm({
                      ...autoDebitForm,
                      sourceAccountId: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                  disabled={!autoDebitForm.customerId}
                >
                  <option value="">Select source account</option>
                  {accounts
                    .filter(
                      (account) =>
                        account.customer_id == autoDebitForm.customerId,
                    )
                    .map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.account_number}
                      </option>
                    ))}
                </select>
              </div>

              {/* Target Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Target Type
                </label>
                <select
                  value={autoDebitForm.targetType}
                  onChange={(e) =>
                    setAutoDebitForm({
                      ...autoDebitForm,
                      targetType: e.target.value,
                      targetId: "",
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="savings">Savings Account</option>
                  <option value="loan">Loan Repayment</option>
                </select>
              </div>

              {/* Target Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Target{" "}
                  {autoDebitForm.targetType === "loan" ? "Loan" : "Account"}
                </label>
                <select
                  value={autoDebitForm.targetId}
                  onChange={(e) =>
                    setAutoDebitForm({
                      ...autoDebitForm,
                      targetId: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={!autoDebitForm.customerId}
                >
                  <option value="">Select target</option>
                  {getFilteredOptions().map((option) => (
                    <option key={option.id} value={option.id}>
                      {autoDebitForm.targetType === "loan"
                        ? `${option.loan_type} - ${option.loan_id}`
                        : option.account_number}
                    </option>
                  ))}
                </select>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                    ₦
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={autoDebitForm.amount}
                    onChange={(e) =>
                      setAutoDebitForm({
                        ...autoDebitForm,
                        amount: e.target.value,
                      })
                    }
                    placeholder="0.00"
                    className="w-full pl-8 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              {/* Frequency and Day */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Frequency
                  </label>
                  <select
                    value={autoDebitForm.frequency}
                    onChange={(e) =>
                      setAutoDebitForm({
                        ...autoDebitForm,
                        frequency: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    {frequencies.map((freq) => (
                      <option key={freq.value} value={freq.value}>
                        {freq.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Debit Day
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={
                      autoDebitForm.frequency === "monthly"
                        ? "31"
                        : autoDebitForm.frequency === "weekly"
                          ? "7"
                          : "1"
                    }
                    value={autoDebitForm.debitDay}
                    onChange={(e) =>
                      setAutoDebitForm({
                        ...autoDebitForm,
                        debitDay: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                >
                  Create Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
