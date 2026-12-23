import React, { useEffect, useState } from "react";
import api from "../../config/api";
import { useAuth } from "../../context/AuthContext";
import Loading from "../../components/common/Loading";
import { Users, Mail, Calendar } from "lucide-react";

interface UserItem {
  id: string;
  email: string;
  name: string;
  type?: string;
  hotelId?: string;
  createdAt?: string;
  updatedAt?: string;
}

const CustomerListPage: React.FC = () => {
  const { user } = useAuth();
  const hotelId = user?.hotelId || "";

  const [customers, setCustomers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchCustomers = async () => {
      if (!hotelId) {
        setLoading(false);
        setError("No hotel ID found for current user.");
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const res = await api.get("/users", { params: { hotelId } });
        const list: UserItem[] = Array.isArray(res?.data?.data)
          ? res.data.data
          : Array.isArray(res?.data)
          ? res.data
          : [];
        const onlyCustomers = list.filter((u) => u.type === "customer");
        if (isMounted) setCustomers(onlyCustomers);
      } catch (err: unknown) {
        const message =
          (err as { message?: string })?.message || "Failed to load users";
        if (isMounted) setError(message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchCustomers();
    return () => {
      isMounted = false;
    };
  }, [hotelId]);

  if (loading) {
    return <Loading message="Loading customers..." size="large" />;
  }

  if (error) {
    return (
      <div className="glass-card rounded-2xl border border-red-200 p-6 bg-red-50 animate-fadeIn">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
            <svg
              className="w-6 h-6 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-red-800">
              Error Loading Customers
            </h3>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!customers.length) {
    return (
      <div className="space-y-6 animate-fadeIn">
        {/* Page Header */}
        <div className="glass-card rounded-2xl border border-white/40 p-6 md:p-8 shadow-xl">
          <h1 className="text-4xl font-bold gradient-text bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Customer Management
          </h1>
          <p className="text-gray-600">View and manage all your customers</p>
        </div>

        {/* Empty State */}
        <div className="glass-card rounded-2xl border border-white/40 p-12 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
            <Users className="w-10 h-10 text-blue-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            No Customers Yet
          </h3>
          <p className="text-gray-600">
            Customers will appear here once they register
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Page Header */}
      <div className="glass-card rounded-2xl border border-white/40 p-6 md:p-8 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold gradient-text bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Customer Management
            </h1>
            <p className="text-gray-600">
              Showing {customers.length} customer
              {customers.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="hidden md:flex w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 items-center justify-center shadow-lg">
            <Users className="w-8 h-8 text-white" />
          </div>
        </div>
      </div>

      {/* Mobile: Cards */}
      <div className="grid grid-cols-1 gap-4 lg:hidden">
        {customers.map((c) => (
          <div
            key={c.id}
            className="group relative overflow-hidden glass-card rounded-2xl border border-white/40 p-5 hover:shadow-xl transition-all duration-300 animate-fadeIn"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-purple-50 opacity-30 group-hover:opacity-50 transition-opacity duration-300" />

            <div className="relative z-10 flex items-center gap-4">
              {/* Avatar */}
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-md flex-shrink-0">
                <span className="text-white font-bold text-lg">
                  {c.name.charAt(0).toUpperCase()}
                </span>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 truncate">{c.name}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                  <Mail className="w-4 h-4" />
                  <span className="truncate">{c.email}</span>
                </div>
                {c.createdAt && (
                  <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                    <Calendar className="w-3 h-3" />
                    <span>
                      Joined {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop: Modern Table */}
      <div className="hidden lg:block overflow-hidden rounded-2xl border border-white/40 shadow-xl">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="min-w-full">
            <thead>
              <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                <th className="py-4 px-6 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                  Customer
                </th>
                <th className="py-4 px-6 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                  Email
                </th>
                <th className="py-4 px-6 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                  Joined Date
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {customers.map((c, index) => (
                <tr
                  key={c.id}
                  className="hover:bg-blue-50/50 transition-colors duration-150"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-md flex-shrink-0">
                        <span className="text-white font-bold">
                          {c.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-gray-900">
                          {c.name}
                        </div>
                        <div className="text-xs text-gray-500">Customer</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2 text-gray-700">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">{c.email}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2 text-gray-700">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">
                        {c.createdAt
                          ? new Date(c.createdAt).toLocaleDateString()
                          : "N/A"}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CustomerListPage;
