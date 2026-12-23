import { type FC, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  useCreateHotel,
  type CreateHotelPayload,
} from "../../hooks/useCreateHotel";
import { useAuth } from "../../context/AuthContext";
import api from "../../config/api";
import { toast } from "react-toastify";

const CreateHotelPage: FC = () => {
  const navigate = useNavigate();
  const createHotelMutation = useCreateHotel();
  const { user } = useAuth();

  const [formData, setFormData] = useState<
    Omit<CreateHotelPayload, "ownerId"> & {
      adminEmail?: string;
      adminPassword?: string;
      adminName?: string;
    }
  >({
    name: "",
    address: "",
    hotelDetailsId: null,
    adminEmail: "",
    adminPassword: "",
    adminName: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { name, address, hotelDetailsId } = formData;
      const payload: CreateHotelPayload = {
        name,
        address,
        hotelDetailsId: hotelDetailsId || undefined,
        ownerId: user?.id || "",
      };

      const result = await createHotelMutation.mutateAsync(payload);

      // Create Hotel Admin User immediately
      try {
        await api.post("/users/hotel-admin", {
          email: formData.adminEmail,
          password: formData.adminPassword,
          name: formData.adminName,
          hotelId: result.id,
        });
        toast.success("Hotel and Admin created successfully");
      } catch (adminError) {
        console.error("Failed to create hotel admin:", adminError);
        toast.warn(
          "Hotel created, but failed to create admin user. Please create manually.",
        );
      }

      // Navigate to hotel details page with the created hotel ID
      navigate(`/hotel/details/${result.id}`);
    } catch (error) {
      console.error("Failed to create hotel:", error);
      toast.error("Failed to create hotel");
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          Create New Hotel
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Hotel Name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter hotel name"
            />
          </div>

          <div>
            <label
              htmlFor="address"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Address *
            </label>
            <input
              type="text"
              id="address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter hotel address"
            />
          </div>

          <div className="border-t pt-4 mt-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Hotel Admin Credentials
            </h2>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="adminName"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Admin Name *
                </label>
                <input
                  type="text"
                  id="adminName"
                  name="adminName"
                  value={formData.adminName}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter admin name"
                />
              </div>

              <div>
                <label
                  htmlFor="adminEmail"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Admin Email *
                </label>
                <input
                  type="email"
                  id="adminEmail"
                  name="adminEmail"
                  value={formData.adminEmail}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter admin email"
                />
              </div>

              <div>
                <label
                  htmlFor="adminPassword"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Admin Password *
                </label>
                <input
                  type="password"
                  id="adminPassword"
                  name="adminPassword"
                  value={formData.adminPassword}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter admin password"
                />
              </div>
            </div>
            {/* Owner ID is auto-sent from logged-in user; no need to display */}
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createHotelMutation.isPending}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {createHotelMutation.isPending
                ? "Creating..."
                : "Next: Hotel Details"}
            </button>
          </div>
        </form>

        {createHotelMutation.isError && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600 text-sm">
              Failed to create hotel. Please try again.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateHotelPage;
