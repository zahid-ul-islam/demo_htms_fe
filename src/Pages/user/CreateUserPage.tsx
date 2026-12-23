import React, { useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../config/api";
import { toast } from "react-toastify";
import { useGetHotels } from "../../hooks/useGetHotels";

type RoleValue = "customer" | "staff" | "hotel-admin";

const roleOptions: { label: string; value: RoleValue }[] = [
  { label: "Customer", value: "customer" },
  { label: "Staff", value: "staff" },
  { label: "Hotel Admin", value: "hotel-admin" },
];

const CreateUserPage: React.FC = () => {
  const { user } = useAuth();
  const hotelId = useMemo(() => user?.hotelId || "", [user?.hotelId]);
  const isSuperAdmin = user?.type === "super-admin";
  const { data: hotelsData } = useGetHotels({ limit: 100, page: 1 });

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<RoleValue>("customer");
  const [selectedHotelId, setSelectedHotelId] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const finalHotelId = isSuperAdmin ? selectedHotelId : hotelId;
  const canSubmit = email && password && name && !isSubmitting && finalHotelId;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!finalHotelId) {
      toast.error(
        isSuperAdmin
          ? "Please select a hotel."
          : "No hotel ID found for current user.",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = { email, password, name, hotelId: finalHotelId };
      const endpoint = `/users/${role}`;
      await api.post(endpoint, payload);
      toast.success("User created successfully");
      // Reset form
      setEmail("");
      setPassword("");
      setName("");
      setRole("customer");
      setSelectedHotelId("");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to create user";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Create User</h1>
        <p className="text-gray-600">
          Fill the form to create a user for this hotel.
        </p>
      </div>

      {/* Hotel ID is auto-sent from logged-in user; no need to display */}

      {/* Hotel Selection for Super Admin */}
      {user?.type === "super-admin" && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Hotel
          </label>
          <select
            value={selectedHotelId}
            onChange={(e) => setSelectedHotelId(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="" disabled>
              Select a hotel
            </option>
            {hotelsData?.hotels?.map((hotel) => (
              <option key={hotel.id} value={hotel.id}>
                {hotel.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as RoleValue)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {roleOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="john@example.com"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={!canSubmit}
            className={`inline-flex items-center justify-center px-4 py-2 rounded-md text-white ${
              canSubmit
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            {isSubmitting ? "Creating..." : "Create User"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateUserPage;
