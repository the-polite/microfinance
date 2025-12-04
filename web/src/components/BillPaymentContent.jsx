import { useState, useEffect } from "react";
import {
  Menu,
  Search,
  Bell,
  Plus,
  Smartphone,
  Wifi,
  Zap,
  Tv,
  ArrowRight,
  Phone,
  CreditCard,
  Clock,
} from "lucide-react";

export default function BillPaymentContent({
  sidebarOpen,
  setSidebarOpen,
  rightSidebarOpen,
  setRightSidebarOpen,
}) {
  const [selectedCategory, setSelectedCategory] = useState("airtime");
  const [billServices, setBillServices] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paymentForm, setPaymentForm] = useState({
    serviceId: "",
    beneficiaryNumber: "",
    amount: "",
    customerId: "",
    accountId: "",
  });

  const categories = [
    {
      id: "airtime",
      name: "Airtime",
      icon: Smartphone,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      id: "data",
      name: "Data",
      icon: Wifi,
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-100 dark:bg-green-900/20",
    },
    {
      id: "electricity",
      name: "Electricity",
      icon: Zap,
      color: "text-yellow-600 dark:text-yellow-400",
      bgColor: "bg-yellow-100 dark:bg-yellow-900/20",
    },
    {
      id: "cable_tv",
      name: "Cable TV",
      icon: Tv,
      color: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-100 dark:bg-purple-900/20",
    },
  ];

  useEffect(() => {
    fetchBillServices();
    fetchRecentPayments();
  }, [selectedCategory]);

  const fetchBillServices = async () => {
    try {
      const response = await fetch(
        `/api/bills/services?category=${selectedCategory}`,
      );
      if (!response.ok) {
        throw new Error(`Failed to fetch services: ${response.status}`);
      }
      const data = await response.json();
      setBillServices(data.services || []);
    } catch (error) {
      console.error("Error fetching bill services:", error);
      // Fallback data
      setBillServices([
        {
          id: 1,
          service_name: "MTN Airtime",
          provider_name: "MTN Nigeria",
          service_fee: 0,
        },
        {
          id: 2,
          service_name: "Glo Airtime",
          provider_name: "Globacom",
          service_fee: 0,
        },
        {
          id: 3,
          service_name: "Airtel Airtime",
          provider_name: "Airtel Nigeria",
          service_fee: 0,
        },
        {
          id: 4,
          service_name: "9mobile Airtime",
          provider_name: "9mobile",
          service_fee: 0,
        },
      ]);
    }
  };

  const fetchRecentPayments = async () => {
    try {
      const response = await fetch("/api/bills/payments/recent");
      if (!response.ok) {
        throw new Error(`Failed to fetch recent payments: ${response.status}`);
      }
      const data = await response.json();
      setRecentPayments(data.payments || []);
    } catch (error) {
      console.error("Error fetching recent payments:", error);
      setRecentPayments([
        {
          id: 1,
          service_name: "MTN Airtime",
          beneficiary_number: "08012345678",
          amount: 1000,
          payment_status: "completed",
          created_at: "2024-01-15",
          customer_name: "Adebayo Johnson",
        },
        {
          id: 2,
          service_name: "DSTV Subscription",
          beneficiary_number: "12345678",
          amount: 4500,
          payment_status: "pending",
          created_at: "2024-01-14",
          customer_name: "Fatima Aliyu",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handlePayBill = async (e) => {
    e.preventDefault();

    if (
      !paymentForm.serviceId ||
      !paymentForm.beneficiaryNumber ||
      !paymentForm.amount
    ) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      const response = await fetch("/api/bills/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          serviceId: parseInt(paymentForm.serviceId),
          beneficiaryNumber: paymentForm.beneficiaryNumber,
          amount: parseFloat(paymentForm.amount),
          customerId: 1, // Default to first customer for demo
          accountId: 1, // Default to first account for demo
        }),
      });

      if (!response.ok) {
        throw new Error(`Payment failed: ${response.status}`);
      }

      const result = await response.json();
      alert("Payment initiated successfully!");

      // Reset form
      setPaymentForm({
        serviceId: "",
        beneficiaryNumber: "",
        amount: "",
        customerId: "",
        accountId: "",
      });

      // Refresh recent payments
      fetchRecentPayments();
    } catch (error) {
      console.error("Error processing payment:", error);
      alert("Payment failed. Please try again.");
    }
  };

  const StatusBadge = ({ status }) => (
    <div
      className={`
      inline-flex items-center px-3 sm:px-5 py-1 rounded-full text-xs sm:text-sm font-medium
      ${
        status === "completed"
          ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
          : status === "pending"
            ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400"
            : "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"
      }
    `}
    >
      {status === "completed"
        ? "Completed"
        : status === "pending"
          ? "Pending"
          : "Failed"}
    </div>
  );

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
    }).format(amount);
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
                Bill Payments
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Pay bills for airtime, data, electricity and more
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
          {/* Category Selection */}
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Select Service Category
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`
                      p-4 rounded-lg border-2 transition-all duration-150 ease-in-out
                      ${
                        selectedCategory === category.id
                          ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                          : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 bg-white dark:bg-gray-700"
                      }
                    `}
                  >
                    <div className="flex flex-col items-center space-y-2">
                      <div
                        className={`w-12 h-12 rounded-full ${category.bgColor} flex items-center justify-center`}
                      >
                        <Icon size={24} className={category.color} />
                      </div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {category.name}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {/* Payment Form */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
                Make Payment
              </h2>

              <form onSubmit={handlePayBill} className="space-y-4">
                {/* Service Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Select Service
                  </label>
                  <select
                    value={paymentForm.serviceId}
                    onChange={(e) =>
                      setPaymentForm({
                        ...paymentForm,
                        serviceId: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select a service</option>
                    {billServices.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.service_name} - {service.provider_name}
                        {service.service_fee > 0 &&
                          ` (Fee: ${formatCurrency(service.service_fee)})`}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Beneficiary Number */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    {selectedCategory === "airtime" ||
                    selectedCategory === "data"
                      ? "Phone Number"
                      : selectedCategory === "electricity"
                        ? "Meter Number"
                        : selectedCategory === "cable_tv"
                          ? "Decoder Number"
                          : "Account Number"}
                  </label>
                  <div className="relative">
                    <Phone
                      size={20}
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                    />
                    <input
                      type="text"
                      value={paymentForm.beneficiaryNumber}
                      onChange={(e) =>
                        setPaymentForm({
                          ...paymentForm,
                          beneficiaryNumber: e.target.value,
                        })
                      }
                      placeholder={
                        selectedCategory === "airtime" ||
                        selectedCategory === "data"
                          ? "08012345678"
                          : "1234567890"
                      }
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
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
                      value={paymentForm.amount}
                      onChange={(e) =>
                        setPaymentForm({
                          ...paymentForm,
                          amount: e.target.value,
                        })
                      }
                      placeholder="0.00"
                      className="w-full pl-8 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                </div>

                {/* Quick Amount Buttons for Airtime */}
                {selectedCategory === "airtime" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Quick Amount
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[100, 200, 500, 1000].map((amount) => (
                        <button
                          key={amount}
                          type="button"
                          onClick={() =>
                            setPaymentForm({
                              ...paymentForm,
                              amount: amount.toString(),
                            })
                          }
                          className="px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                        >
                          ₦{amount}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-150 flex items-center justify-center space-x-2"
                >
                  <CreditCard size={18} />
                  <span>Pay Now</span>
                </button>
              </form>
            </div>

            {/* Recent Payments */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Recent Payments
                </h2>
                <button className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium flex items-center">
                  View All
                  <ArrowRight size={16} className="ml-1" />
                </button>
              </div>

              <div className="space-y-4">
                {loading ? (
                  <div className="space-y-3">
                    {[...Array(3)].map((_, index) => (
                      <div key={index} className="animate-pulse">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                          <div className="flex-1 space-y-1">
                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                          </div>
                          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : recentPayments.length > 0 ? (
                  recentPayments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center space-x-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
                    >
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                        <Phone
                          size={20}
                          className="text-blue-600 dark:text-blue-400"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {payment.service_name}
                        </p>
                        <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                          <span>{payment.beneficiary_number}</span>
                          <span>•</span>
                          <span className="flex items-center">
                            <Clock size={12} className="mr-1" />
                            {payment.created_at}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {formatCurrency(payment.amount)}
                        </p>
                        <StatusBadge status={payment.payment_status} />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Phone
                      size={48}
                      className="mx-auto text-gray-300 dark:text-gray-600 mb-4"
                    />
                    <p className="text-gray-500 dark:text-gray-400">
                      No recent payments
                    </p>
                    <p className="text-sm text-gray-400 dark:text-gray-500">
                      Your payment history will appear here
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
