import React, { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "./components/Sidebar/Sidebar";
import TopNav from "./components/TopNav/TopNav";
import { useGetOrders } from "./hooks/useGetOrders";
import { useAuth } from "./context/AuthContext";
import { UserType } from "./types/UserType";
import { ShieldAlert, X } from "lucide-react";

const BasePage: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(
    () => window.innerWidth >= 768,
  );
  const { user, isImpersonating, impersonationData, exitImpersonation } =
    useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Check if user is SUPER_ADMIN or ADMIN
  const isAdminUser =
    user?.type === UserType.SUPER_ADMIN || user?.type === UserType.ADMIN;

  // Only fetch orders for non-admin users
  const { data: orders } = useGetOrders({
    enabled: !isAdminUser && !isImpersonating,
  });

  const orderCount = Array.isArray(orders) ? orders.length : 0;
  const ORDERS_SEEN_KEY = "ordersSeenCount";

  const getInitialSeenCount = (orderCount: number) => {
    const stored = localStorage.getItem(ORDERS_SEEN_KEY);
    if (stored && !isNaN(Number(stored))) {
      return Number(stored);
    }
    return orderCount;
  };

  const [ordersSeenCount, setOrdersSeenCount] = useState<number>(() =>
    getInitialSeenCount(Array.isArray(orders) ? orders.length : 0),
  );

  // When the orders change, update seenCount if needed
  useEffect(() => {
    // Ensure that if you have more orders than seen count and never visited orders page,
    // badge still shows. But don't override seen count unless desired.
  }, [orders]);

  // Update ordersSeenCount when visiting orders page, to the most recent count
  useEffect(() => {
    if (location.pathname === "/orders") {
      setOrdersSeenCount(orderCount);
      localStorage.setItem(ORDERS_SEEN_KEY, String(orderCount));
    }
  }, [location.pathname, orderCount]);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Calculate number of new orders for badge
  const newOrders = orderCount - ordersSeenCount;
  const showOrderBadge = location.pathname !== "/orders" && newOrders > 0;
  const badgeCount = showOrderBadge ? newOrders : 0;

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleExitImpersonation = () => {
    exitImpersonation();
    navigate("/hotels");
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/20">
      <Sidebar isOpen={isSidebarOpen} orderCount={badgeCount} />

      {/* Mobile backdrop when sidebar open */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      <div
        className={`flex flex-col flex-1 min-h-screen transition-all duration-300 ${
          isSidebarOpen ? "md:ml-64" : "md:ml-20"
        }`}
      >
        <TopNav toggleSidebar={toggleSidebar} isSidebarOpen={isSidebarOpen} />

        {/* Impersonation Banner */}
        {isImpersonating && impersonationData && (
          <div className="sticky top-[72px] z-[55] bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 text-white shadow-lg">
            <div className="flex items-center justify-between px-4 py-2.5">
              <div className="flex items-center gap-3">
                <ShieldAlert className="w-5 h-5 animate-pulse flex-shrink-0" />
                <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
                  <span className="text-sm font-bold">Impersonation Mode</span>
                  <span className="text-xs sm:text-sm opacity-90">
                    Acting as admin for{" "}
                    <strong>{impersonationData.hotelName}</strong>
                  </span>
                </div>
              </div>
              <button
                onClick={handleExitImpersonation}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-semibold transition-all duration-200 backdrop-blur-sm border border-white/30 flex-shrink-0"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Exit</span>
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-3 md:p-5 lg:p-6 transition-all duration-300">
          <div className="min-h-full animate-fadeIn">
            <Outlet />
          </div>
        </main>

        <footer className="glass-card border-t border-gray-200/50 py-4 text-center backdrop-blur-md">
          <div className="text-sm text-gray-600 font-medium">
            Hotel Management Admin © 2025
          </div>
        </footer>
      </div>
    </div>
  );
};

export default BasePage;
