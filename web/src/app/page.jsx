import { useState } from "react";
import MicrofinanceSidebar from "@/components/MicrofinanceSidebar";
import MicrofinanceDashboardContent from "@/components/MicrofinanceDashboardContent";
import BillPaymentContent from "@/components/BillPaymentContent";
import AutoDebitContent from "@/components/AutoDebitContent";
import LoanManagementContent from "@/components/LoanManagementContent";
import SavingsManagementContent from "@/components/SavingsManagementContent";
import ReportsContent from "@/components/ReportsContent";
import { X, Menu } from "lucide-react";

export default function HomePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");

  const renderMainContent = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <MicrofinanceDashboardContent
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            rightSidebarOpen={rightSidebarOpen}
            setRightSidebarOpen={setRightSidebarOpen}
          />
        );
      case "bills":
        return (
          <BillPaymentContent
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            rightSidebarOpen={rightSidebarOpen}
            setRightSidebarOpen={setRightSidebarOpen}
          />
        );
      case "auto-debit":
        return (
          <AutoDebitContent
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            rightSidebarOpen={rightSidebarOpen}
            setRightSidebarOpen={setRightSidebarOpen}
          />
        );
      case "loans":
        return (
          <LoanManagementContent
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            rightSidebarOpen={rightSidebarOpen}
            setRightSidebarOpen={setRightSidebarOpen}
          />
        );
      case "savings":
        return (
          <SavingsManagementContent
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            rightSidebarOpen={rightSidebarOpen}
            setRightSidebarOpen={setRightSidebarOpen}
          />
        );
      case "customers":
        return (
          <div className="flex-1 bg-gray-50 dark:bg-gray-900 h-full overflow-y-auto flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Customer Management
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Customer management features coming soon...
              </p>
            </div>
          </div>
        );
      case "reports":
        return (
          <ReportsContent
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            rightSidebarOpen={rightSidebarOpen}
            setRightSidebarOpen={setRightSidebarOpen}
          />
        );
      case "settings":
        return (
          <div className="flex-1 bg-gray-50 dark:bg-gray-900 h-full overflow-y-auto flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Settings
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Settings page coming soon...
              </p>
            </div>
          </div>
        );
      default:
        return (
          <MicrofinanceDashboardContent
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            rightSidebarOpen={rightSidebarOpen}
            setRightSidebarOpen={setRightSidebarOpen}
          />
        );
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* LEFT SIDEBAR - Navigation panel with MicroBank branding */}
      {/* Desktop sidebar */}
      <div className="hidden lg:block h-screen">
        <div className="w-64 bg-white dark:bg-gray-800 h-screen flex flex-col">
          {/* Brand Block */}
          <div className="px-6 py-8 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              {/* Simple Logo */}
              <div className="w-12 h-12 rounded-full bg-blue-600 dark:bg-blue-500 flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xl font-bold">M</span>
              </div>

              {/* Wordmark */}
              <span className="ml-3 text-2xl font-semibold text-gray-900 dark:text-white">
                MicroBank
              </span>
            </div>
          </div>

          {/* Navigation Sections */}
          <nav className="flex-1 px-6 py-8 space-y-8 overflow-y-auto">
            {/* General Section */}
            <div>
              <h3 className="text-[13px] font-light tracking-wide text-gray-500 dark:text-gray-400 mb-5 uppercase">
                General
              </h3>
              <div className="space-y-4">
                {[
                  { id: "dashboard", label: "Dashboard", icon: "Home" },
                  { id: "loans", label: "Loans", icon: "CreditCard" },
                  { id: "savings", label: "Savings", icon: "PiggyBank" },
                  { id: "customers", label: "Customers", icon: "Users" },
                  { id: "bills", label: "Bill Payments", icon: "Receipt" },
                  { id: "auto-debit", label: "Auto Debit", icon: "RefreshCw" },
                  { id: "reports", label: "Reports", icon: "BarChart3" },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`
                      relative w-full flex items-center h-10 px-6 rounded-lg transition-all duration-150 ease-in-out
                      hover:bg-gray-100 dark:hover:bg-gray-700
                      focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-0
                      ${activeSection === item.id ? "text-blue-600 dark:text-blue-400" : "text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"}
                    `}
                  >
                    {activeSection === item.id && (
                      <div className="absolute left-0 top-0 w-1 h-full bg-blue-600 dark:bg-blue-400 rounded-r-full" />
                    )}
                    <span className="ml-5 text-[15px] font-normal">
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="my-7">
              <hr className="border-gray-200 dark:border-gray-700" />
            </div>

            {/* Tools Section */}
            <div>
              <h3 className="text-[13px] font-light tracking-wide text-gray-500 dark:text-gray-400 mb-5 uppercase">
                Tools
              </h3>
              <div className="space-y-4">
                <button
                  onClick={() => setActiveSection("settings")}
                  className={`
                    relative w-full flex items-center h-10 px-6 rounded-lg transition-all duration-150 ease-in-out
                    hover:bg-gray-100 dark:hover:bg-gray-700
                    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-0
                    ${activeSection === "settings" ? "text-blue-600 dark:text-blue-400" : "text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"}
                  `}
                >
                  {activeSection === "settings" && (
                    <div className="absolute left-0 top-0 w-1 h-full bg-blue-600 dark:bg-blue-400 rounded-r-full" />
                  )}
                  <span className="ml-5 text-[15px] font-normal">Settings</span>
                </button>
              </div>
            </div>
          </nav>

          {/* Log Out Row */}
          <div className="px-6 pb-8">
            <button
              className="relative w-full flex items-center h-10 px-6 rounded-lg transition-all duration-150 ease-in-out
                hover:bg-gray-100 dark:hover:bg-gray-700
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-0
                text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
              onClick={() => {
                console.log("Logging out...");
              }}
            >
              <span className="ml-5 text-[15px] font-normal">Log out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black opacity-50 dark:opacity-70"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-64 h-screen bg-white dark:bg-gray-800 shadow-xl">
            <div className="absolute top-4 right-4">
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
              >
                <X size={24} />
              </button>
            </div>
            {/* Same sidebar content as desktop but in mobile overlay */}
            <div className="w-64 bg-white dark:bg-gray-800 h-screen flex flex-col">
              {/* Brand Block */}
              <div className="px-6 py-8 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-blue-600 dark:bg-blue-500 flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xl font-bold">M</span>
                  </div>
                  <span className="ml-3 text-2xl font-semibold text-gray-900 dark:text-white">
                    MicroBank
                  </span>
                </div>
              </div>

              {/* Navigation - same as desktop */}
              <nav className="flex-1 px-6 py-8 space-y-8 overflow-y-auto">
                <div>
                  <h3 className="text-[13px] font-light tracking-wide text-gray-500 dark:text-gray-400 mb-5 uppercase">
                    General
                  </h3>
                  <div className="space-y-4">
                    {[
                      { id: "dashboard", label: "Dashboard" },
                      { id: "loans", label: "Loans" },
                      { id: "savings", label: "Savings" },
                      { id: "customers", label: "Customers" },
                      { id: "bills", label: "Bill Payments" },
                      { id: "auto-debit", label: "Auto Debit" },
                      { id: "reports", label: "Reports" },
                    ].map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveSection(item.id);
                          setSidebarOpen(false);
                        }}
                        className={`
                          relative w-full flex items-center h-10 px-6 rounded-lg transition-all duration-150 ease-in-out
                          hover:bg-gray-100 dark:hover:bg-gray-700
                          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-0
                          ${activeSection === item.id ? "text-blue-600 dark:text-blue-400" : "text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"}
                        `}
                      >
                        {activeSection === item.id && (
                          <div className="absolute left-0 top-0 w-1 h-full bg-blue-600 dark:bg-blue-400 rounded-r-full" />
                        )}
                        <span className="ml-5 text-[15px] font-normal">
                          {item.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex min-w-0 h-screen">
        {/* Main Content */}
        <div className="flex-1 min-w-0 h-full">{renderMainContent()}</div>
      </div>
    </div>
  );
}
