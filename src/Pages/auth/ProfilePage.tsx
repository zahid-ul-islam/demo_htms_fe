// src/Pages/auth/ProfilePage.tsx
import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../config/api";
import Loading from "../../components/common/Loading";
import {
  Building2,
  Mail,
  User as UserIcon,
  Shield,
  UserCircle2,
  MapPin,
} from "lucide-react";

interface HotelInfo {
  id?: string;
  name?: string;
  address?: string;
}

const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [hotel, setHotel] = useState<HotelInfo | null>(null);
  const [loadingHotel, setLoadingHotel] = useState(false);
  const [hotelError, setHotelError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchHotel = async () => {
      if (!user?.hotelId) {
        setHotel(null);
        return;
      }
      setLoadingHotel(true);
      setHotelError(null);
      try {
        const res = await api.get(`/hotels/${user.hotelId}`);
        const h = res?.data?.data || res?.data || {};
        const info: HotelInfo = {
          id: h?.id,
          name: h?.name,
          address: h?.hotelDetails?.address || h?.address,
        };
        if (active) setHotel(info);
      } catch (e: unknown) {
        const message =
          e instanceof Error ? e.message : "Failed to load hotel info";
        if (active) setHotelError(message);
      } finally {
        if (active) setLoadingHotel(false);
      }
    };
    fetchHotel();
    return () => {
      active = false;
    };
  }, [user?.hotelId]);

  if (!user) {
    return (
      <div className="glass-card rounded-2xl border border-red-200 p-6 bg-red-50 animate-fadeIn">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
            <UserCircle2 className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <h3 className="font-semibold text-red-800">No User Data</h3>
            <p className="text-red-600 text-sm">
              Unable to load user information
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Page Header with Avatar */}
      <div className="glass-card rounded-2xl border border-white/40 p-6 md:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row items-center gap-6">
          {/* Large Avatar */}
          <div className="relative">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-2xl">
              <span className="text-white font-bold text-4xl">
                {user.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-green-500 border-4 border-white"></div>
          </div>

          {/* User Info */}
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-4xl font-bold gradient-text bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              {user.name}
            </h1>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-gray-600">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                <span>{user.email}</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-semibold">
                <Shield className="w-4 h-4" />
                <span>{user.type}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Info Card */}
        <div className="lg:col-span-2 glass-card rounded-2xl border border-white/40 p-6 md:p-8 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-md">
              <UserIcon className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              Account Details
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Name */}
            <div className="group relative overflow-hidden rounded-xl border border-gray-200 p-4 hover:border-blue-300 transition-all duration-200">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-purple-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 text-gray-500 text-xs font-semibold uppercase tracking-wider mb-2">
                  <UserIcon className="w-3 h-3" />
                  <span>Full Name</span>
                </div>
                <div className="text-gray-900 font-bold text-lg">
                  {user.name ?? "-"}
                </div>
              </div>
            </div>

            {/* Email */}
            <div className="group relative overflow-hidden rounded-xl border border-gray-200 p-4 hover:border-blue-300 transition-all duration-200">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-purple-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 text-gray-500 text-xs font-semibold uppercase tracking-wider mb-2">
                  <Mail className="w-3 h-3" />
                  <span>Email Address</span>
                </div>
                <div className="text-gray-900 font-bold text-lg break-all">
                  {user.email ?? "-"}
                </div>
              </div>
            </div>

            {/* Role */}
            <div className="group relative overflow-hidden rounded-xl border border-gray-200 p-4 hover:border-blue-300 transition-all duration-200">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-purple-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 text-gray-500 text-xs font-semibold uppercase tracking-wider mb-2">
                  <Shield className="w-3 h-3" />
                  <span>User Role</span>
                </div>
                <div className="text-gray-900 font-bold text-lg capitalize">
                  {user.type ?? "N/A"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hotel Info Card */}
        <div className="glass-card rounded-2xl border border-white/40 p-6 md:p-8 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center shadow-md">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Hotel</h2>
          </div>

          {loadingHotel ? (
            <div className="flex items-center justify-center p-8">
              <Loading message="Loading hotel..." size="small" />
            </div>
          ) : hotelError ? (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200">
              <p className="text-red-700 text-sm">{hotelError}</p>
            </div>
          ) : hotel?.name || hotel?.address ? (
            <div className="space-y-4">
              {/* Hotel Name */}
              <div className="group relative overflow-hidden rounded-xl border border-gray-200 p-4 hover:border-green-300 transition-all duration-200">
                <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-teal-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                <div className="relative z-10">
                  <div className="flex items-center gap-2 text-gray-500 text-xs font-semibold uppercase tracking-wider mb-2">
                    <Building2 className="w-3 h-3" />
                    <span>Hotel Name</span>
                  </div>
                  <div className="text-gray-900 font-bold text-lg">
                    {hotel.name || "-"}
                  </div>
                </div>
              </div>

              {/* Hotel Address */}
              {hotel.address && (
                <div className="group relative overflow-hidden rounded-xl border border-gray-200 p-4 hover:border-green-300 transition-all duration-200">
                  <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-teal-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 text-gray-500 text-xs font-semibold uppercase tracking-wider mb-2">
                      <MapPin className="w-3 h-3" />
                      <span>Address</span>
                    </div>
                    <div className="text-gray-900 text-sm">{hotel.address}</div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 text-center rounded-xl bg-gray-50 border border-gray-200">
              <Building2 className="w-12 h-12 mx-auto text-gray-400 mb-3" />
              <p className="text-gray-600 font-medium">No hotel assigned</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
