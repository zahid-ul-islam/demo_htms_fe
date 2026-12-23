import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BedDouble, Lock, Hotel, CheckCircle, Tag } from "lucide-react";
import { useCreateRoom } from "../../hooks/useCreateRoom";
import Button from "../../components/common/Button";

const CreateRoomPage: React.FC = () => {
  const navigate = useNavigate();
  const { createRoom, loading, error } = useCreateRoom();

  const [formData, setFormData] = useState({
    name: "",
    password: "",
    initialPrice: 0,
    category: "",
    status: "available",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createRoom(formData, () => {
        navigate("/rooms");
      });
    } catch {
      // Error handled in hook
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === "initialPrice" ? parseFloat(value) || 0 : value,
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-2xl mx-auto">
      {/* Header */}
      <div className="glass-card rounded-2xl border border-white/40 p-5 md:p-6 shadow-sm">
        <h1 className="text-2xl md:text-3xl font-bold gradient-text bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-1">
          Create New Room
        </h1>
        <p className="text-sm text-gray-600 font-medium">Add a new room to your hotel</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 text-red-600 border border-red-200 animate-fadeIn">
          {error}
        </div>
      )}

      {/* Form */}
      <div className="glass-card rounded-2xl border border-white/40 p-6 md:p-8 shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-blue-500" />
              Room Name / Number
            </label>
            <input
              type="text"
              name="name"
              required
              placeholder="e.g. Room 101"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-white/50 border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all placeholder-gray-400"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Lock className="w-4 h-4 text-purple-500" />
              Room Password
            </label>
            <input
              type="text"
              name="password"
              required
              placeholder="Set a password for the room tablet"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-white/50 border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none transition-all placeholder-gray-400"
            />
            <p className="text-xs text-gray-500">
              Used for room device authentication
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Tag className="w-4 h-4 text-emerald-500" />
              Default Nightly Rate
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-gray-500 font-medium">৳</span>
              <input
                type="number"
                name="initialPrice"
                required
                min="0"
                step="0.01"
                placeholder="e.g. 2500"
                value={formData.initialPrice}
                onChange={handleChange}
                className="w-full pl-8 pr-4 py-3 rounded-xl bg-white/50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all placeholder-gray-400"
              />
            </div>
            <p className="text-xs text-gray-500">
              Used as the default rate when a booking does not specify a custom price.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Hotel className="w-4 h-4 text-indigo-500" />
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl bg-white/50 border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-gray-700"
              >
                <option value="">Select Category</option>
                <option value="standard">Standard</option>
                <option value="deluxe">Deluxe</option>
                <option value="suite">Suite</option>
                <option value="vip">VIP</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                Initial Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl bg-white/50 border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all text-gray-700"
              >
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
                <option value="booked">Booked</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex gap-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/rooms")}
              className="w-full"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={loading}
              className="w-full"
              variant="primary"
            >
              Create Room
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateRoomPage;
