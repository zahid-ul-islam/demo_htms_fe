import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import { navbarItemsWithSubNav } from "./SidebarContent";
import { useAuth } from "../../context/AuthContext";
import { UserType } from "../../types/UserType";
import { ChevronDown, Hotel } from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  orderCount?: number;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, orderCount = 0 }) => {
  const location = useLocation();
  const [openSubNav, setOpenSubNav] = useState<string | null>(null);
  const { user } = useAuth();

  const toggleSubNav = (name: string) => {
    setOpenSubNav((curr) => (curr === name ? null : name));
  };

  // Function to check if user has access to a nav item
  const hasAccess = useCallback(
    (allowedUserTypes?: UserType[]) => {
      if (!allowedUserTypes || allowedUserTypes.length === 0) {
        return true;
      }

      const userType = user?.type as UserType;
      return userType && allowedUserTypes.includes(userType);
    },
    [user?.type]
  );

  // Filter navigation items based on user permissions
  const filteredNavItems = useMemo(
    () =>
      navbarItemsWithSubNav.filter((item) => hasAccess(item.allowedUserTypes)),
    [hasAccess]
  );

  // This effect ensures the correct sub-menu is open when the page loads
  useEffect(() => {
    const currentItem = filteredNavItems.find((item) =>
      item.subNav?.some((subItem) => subItem.link === location.pathname)
    );
    if (currentItem) {
      setOpenSubNav(currentItem.name);
    }
  }, [location.pathname, filteredNavItems]);

  return (
    <div
      className={`h-screen fixed top-0 left-0 z-50 transition-all duration-300 custom-scrollbar overflow-y-auto
        ${isOpen ? "translate-x-0 w-64" : "-translate-x-full w-64"} 
        md:translate-x-0 ${isOpen ? "md:w-64" : "md:w-20"}
        bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 text-white shadow-2xl`}
    >
      {/* Logo Section */}
      <div
        className={`p-6 border-b border-gray-700/50 ${!isOpen ? "md:p-4" : ""}`}
      >
        <div
          className={`flex items-center gap-3 ${
            !isOpen ? "md:justify-center" : ""
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/50">
            <Hotel className="w-6 h-6 text-white" />
          </div>
          {isOpen && (
            <div className="flex flex-col">
              <span className="text-xl font-bold gradient-text bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Hotel Admin
              </span>
              <span className="text-xs text-gray-400">Management System</span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="mt-6 px-3">
        <ul className="space-y-2">
          {filteredNavItems.map((item) => {
            const isActive =
              item.link === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(
                    item.link || "non-existent-path"
                  );

            const filteredSubNav = item.subNav?.filter((subItem) =>
              hasAccess(subItem.allowedUserTypes)
            );
            const hasSubNav = filteredSubNav && filteredSubNav.length > 0;

            return (
              <li key={item.name} className="relative">
                <Link
                  to={item.link || "#"}
                  onClick={(e) => {
                    if (hasSubNav) {
                      e.preventDefault();
                      toggleSubNav(item.name);
                    }
                  }}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl font-medium
                    transition-all duration-300 group relative overflow-hidden
                    ${
                      isActive
                        ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/50"
                        : "hover:bg-white/10 text-gray-300 hover:text-white"
                    }
                    ${!isOpen ? "md:justify-center md:px-3" : ""}
                  `}
                >
                  {/* Hover effect background */}
                  {!isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600/0 to-purple-600/0 group-hover:from-blue-600/20 group-hover:to-purple-600/20 transition-all duration-300 rounded-xl" />
                  )}

                  {/* Icon */}
                  {item.icon && (
                    <item.icon
                      className={`w-5 h-5 relative z-10 ${
                        isActive
                          ? "text-white"
                          : "text-gray-400 group-hover:text-white"
                      } transition-colors`}
                    />
                  )}

                  {/* Label */}
                  {isOpen && (
                    <span className="flex-1 relative z-10 flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        {item.name}
                        {item.name === "Orders" && orderCount > 0 && (
                          <span className="px-2 py-0.5 text-xs font-bold bg-red-500 text-white rounded-full animate-pulse shadow-lg">
                            {orderCount}
                          </span>
                        )}
                      </span>
                      {hasSubNav && (
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-300 ${
                            openSubNav === item.name ? "rotate-180" : ""
                          }`}
                        />
                      )}
                    </span>
                  )}
                </Link>

                {/* Sub Navigation */}
                {isOpen && hasSubNav && openSubNav === item.name && (
                  <ul className="mt-2 ml-4 space-y-1 border-l-2 border-gray-700/50 pl-4 animate-fadeIn">
                    {filteredSubNav.map((subItem) => {
                      const isSubActive = location.pathname === subItem.link;
                      return (
                        <li key={subItem.name}>
                          <Link
                            to={subItem.link || "/"}
                            className={`
                              flex items-center gap-2 px-3 py-2 rounded-lg text-sm
                              transition-all duration-200 relative
                              ${
                                isSubActive
                                  ? "text-blue-400 font-semibold bg-blue-500/10"
                                  : "text-gray-400 hover:text-white hover:bg-white/5"
                              }
                            `}
                          >
                            {/* Active indicator */}
                            {isSubActive && (
                              <div className="absolute left-0 w-0.5 h-full bg-blue-400 rounded-r" />
                            )}
                            <span>{subItem.name}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

    </div>
  );
};

export default Sidebar;
