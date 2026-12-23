import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  CreditCard,
  Hotel,
  CheckCircle,
  UtensilsCrossed,
  Users,
  Info,
  BedDouble,
  LayoutGrid,
} from "lucide-react";
import { useCreateRoomBooking } from "../../hooks/useCreateRoomBooking";
import { useGetRooms } from "../../hooks/useGetRooms";
import { useGetMealPlans } from "../../hooks/useGetMealPlans";
import Button from "../../components/common/Button";

const PRICING_HELP: Record<string, string> = {
  per_booking: "flat fee per booking",
  per_night: "fee × nights",
  per_guest: "fee × meal guests",
  per_guest_per_night: "fee × meal guests × nights",
};

function calcMealSubtotal(
  price: number,
  pricingType: string,
  nights: number,
  mealGuests: number,
): number {
  switch (pricingType) {
    case "per_booking":
      return price;
    case "per_night":
      return price * nights;
    case "per_guest":
      return price * mealGuests;
    case "per_guest_per_night":
      return price * mealGuests * nights;
    default:
      return price * mealGuests * nights;
  }
}

const CreateRoomBookingPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    createBooking,
    loading: creating,
    error: createError,
  } = useCreateRoomBooking();

  const { data: rooms, loading: roomsLoading } = useGetRooms({ limit: 100 });
  const { data: mealPlans, loading: plansLoading } = useGetMealPlans({
    isActive: true,
  });

  const [selectedCategory, setSelectedCategory] = useState("");

  const [formData, setFormData] = useState({
    roomId: "",
    userName: "",
    userEmail: "",
    userPhone: "",
    checkInDate: "",
    checkOutDate: "",
    roomPrice: 0,
    numberOfNights: 1,
    guestCount: 1,
    mealPlanId: "",
    mealGuestCount: 0,
    discount: 0,
    paid: 0,
    status: "confirmed",
    notes: "",
  });

  // Unique categories derived from rooms
  const categories = useMemo(() => {
    if (!rooms) return [];
    const cats = new Set(rooms.map((r) => r.category || "Standard"));
    return Array.from(cats).sort();
  }, [rooms]);

  // Available rooms filtered by category + status
  const availableRooms = useMemo(() => {
    if (!rooms) return [];
    return rooms.filter((r) => {
      const matchStatus = r.status !== "booked" && r.status !== "unavailable";
      const matchCat =
        !selectedCategory ||
        (r.category || "Standard") === selectedCategory;
      return matchStatus && matchCat;
    });
  }, [rooms, selectedCategory]);

  // Reset room when category changes
  useEffect(() => {
    setFormData((prev) => ({ ...prev, roomId: "" }));
  }, [selectedCategory]);

  // Auto-calculate nights
  useEffect(() => {
    if (formData.checkInDate && formData.checkOutDate) {
      const start = new Date(formData.checkInDate);
      const end = new Date(formData.checkOutDate);
      const diffDays = Math.ceil(
        Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24),
      );
      if (diffDays > 0) {
        setFormData((prev) => ({ ...prev, numberOfNights: diffDays }));
      }
    }
  }, [formData.checkInDate, formData.checkOutDate]);

  // Pre-fill roomPrice from selected room's initialPrice
  useEffect(() => {
    if (!formData.roomId || !rooms) return;
    const selectedRoom = rooms.find((r) => r.id === formData.roomId);
    if (selectedRoom?.initialPrice != null) {
      setFormData((prev) => ({
        ...prev,
        roomPrice: selectedRoom.initialPrice,
      }));
    }
  }, [formData.roomId, rooms]);

  const selectedRoom = useMemo(
    () => rooms?.find((r) => r.id === formData.roomId) ?? null,
    [rooms, formData.roomId],
  );

  const selectedMealPlan = useMemo(
    () => mealPlans?.find((p) => p.id === formData.mealPlanId) ?? null,
    [mealPlans, formData.mealPlanId],
  );

  // Preview calculations (mirror backend formulas)
  const effectiveMealGuests =
    formData.mealGuestCount > 0 ? formData.mealGuestCount : formData.guestCount;

  const roomSubtotal = formData.roomPrice * formData.numberOfNights;
  const mealSubtotal = selectedMealPlan
    ? calcMealSubtotal(
        selectedMealPlan.price,
        selectedMealPlan.pricingType,
        formData.numberOfNights,
        effectiveMealGuests,
      )
    : 0;
  const subtotal = roomSubtotal + mealSubtotal;
  const total = Math.max(0, subtotal - formData.discount);
  const balance = Math.max(0, total - formData.paid);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: [
        "roomPrice",
        "discount",
        "paid",
        "numberOfNights",
        "guestCount",
        "mealGuestCount",
      ].includes(name)
        ? parseFloat(value) || 0
        : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        roomId: formData.roomId,
        userName: formData.userName,
        userEmail: formData.userEmail || undefined,
        userPhone: formData.userPhone || undefined,
        checkInDate: new Date(formData.checkInDate).toISOString(),
        checkOutDate: new Date(formData.checkOutDate).toISOString(),
        numberOfNights: formData.numberOfNights,
        guestCount: formData.guestCount || undefined,
        roomPrice: formData.roomPrice || undefined,
        discount: formData.discount || undefined,
        paid: formData.paid || undefined,
        status: formData.status,
        notes: formData.notes || undefined,
      };
      if (formData.mealPlanId) {
        payload.mealPlanId = formData.mealPlanId;
        if (formData.mealGuestCount > 0)
          payload.mealGuestCount = formData.mealGuestCount;
      }
      await createBooking(payload, () => navigate("/rooms/bookings"));
    } catch {
      // error shown via hook
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
      {/* Header */}
      <div className="glass-card rounded-2xl border border-white/40 p-5 md:p-6 shadow-sm">
        <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-1">
          New Room Booking
        </h1>
        <p className="text-sm text-gray-600 font-medium">
          Create a new reservation for a guest
        </p>
      </div>

      {createError && (
        <div className="p-4 rounded-xl bg-red-50 text-red-600 border border-red-200 animate-fadeIn">
          {createError}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        {/* ── Room Selection (full width) ──────────────────────── */}
        <div className="glass-card rounded-2xl border border-white/40 p-6 shadow-xl space-y-4 md:col-span-2">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <BedDouble className="w-5 h-5 text-indigo-500" />
            Select Room
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Category picker */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                <LayoutGrid className="w-4 h-4 text-gray-400" />
                Room Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="input-field w-full px-4 py-2.5 rounded-xl bg-white/50 border border-gray-200"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {roomsLoading && (
                <p className="text-xs text-gray-400">Loading rooms...</p>
              )}
            </div>

            {/* Room picker (filtered by category) */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                <BedDouble className="w-4 h-4 text-gray-400" />
                Room *
              </label>
              <select
                name="roomId"
                required
                value={formData.roomId}
                onChange={handleChange}
                className="input-field w-full px-4 py-2.5 rounded-xl bg-white/50 border border-gray-200"
              >
                <option value="">-- Choose a Room --</option>
                {availableRooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} — ৳{r.initialPrice}/night
                  </option>
                ))}
              </select>
              {!roomsLoading && availableRooms.length === 0 && selectedCategory && (
                <p className="text-xs text-amber-600">
                  No available rooms in this category.
                </p>
              )}
            </div>
          </div>

          {/* Selected room info banner */}
          {selectedRoom && (
            <div className="flex flex-wrap items-center gap-3 p-3 bg-indigo-50 rounded-xl border border-indigo-100">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md flex-shrink-0">
                <BedDouble className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900">{selectedRoom.name}</p>
                <p className="text-xs text-gray-500 capitalize">
                  {selectedRoom.category || "Standard"}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-emerald-700 text-lg">
                  ৳{selectedRoom.initialPrice?.toLocaleString()}
                </p>
                <p className="text-xs text-gray-400">default / night</p>
              </div>
            </div>
          )}
        </div>

        {/* ── Guest Details ────────────────────────────────────── */}
        <div className="glass-card rounded-2xl border border-white/40 p-6 shadow-xl space-y-4">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <User className="w-5 h-5 text-blue-500" />
            Guest Information
          </h3>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Guest Name *
            </label>
            <input
              type="text"
              name="userName"
              required
              value={formData.userName}
              onChange={handleChange}
              className="input-field w-full px-4 py-2 rounded-xl bg-white/50 border border-gray-200"
              placeholder="John Doe"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Email</label>
            <input
              type="email"
              name="userEmail"
              value={formData.userEmail}
              onChange={handleChange}
              className="input-field w-full px-4 py-2 rounded-xl bg-white/50 border border-gray-200"
              placeholder="john@example.com"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Phone</label>
            <input
              type="tel"
              name="userPhone"
              value={formData.userPhone}
              onChange={handleChange}
              className="input-field w-full px-4 py-2 rounded-xl bg-white/50 border border-gray-200"
              placeholder="+1 234 567 8900"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-gray-400" /> Guest Count
            </label>
            <input
              type="number"
              name="guestCount"
              min="1"
              value={formData.guestCount}
              onChange={handleChange}
              className="input-field w-full px-4 py-2 rounded-xl bg-white/50 border border-gray-200"
            />
          </div>
        </div>

        {/* ── Stay Details ──────────────────────────────────────── */}
        <div className="glass-card rounded-2xl border border-white/40 p-6 shadow-xl space-y-4">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Hotel className="w-5 h-5 text-purple-500" />
            Stay Details
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">
                Check-In *
              </label>
              <input
                type="date"
                name="checkInDate"
                required
                value={formData.checkInDate}
                onChange={handleChange}
                className="input-field w-full px-4 py-2 rounded-xl bg-white/50 border border-gray-200"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">
                Check-Out *
              </label>
              <input
                type="date"
                name="checkOutDate"
                required
                value={formData.checkOutDate}
                onChange={handleChange}
                className="input-field w-full px-4 py-2 rounded-xl bg-white/50 border border-gray-200"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="input-field w-full px-4 py-2 rounded-xl bg-white/50 border border-gray-200"
            >
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="checked-in">Checked-In</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">Notes</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              className="input-field w-full px-4 py-2 rounded-xl bg-white/50 border border-gray-200 h-20 resize-none"
              placeholder="Special requests..."
            />
          </div>
        </div>

        {/* ── Meal Plan ─────────────────────────────────────────── */}
        <div className="glass-card rounded-2xl border border-white/40 p-6 shadow-xl space-y-4 md:col-span-2">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-indigo-500" />
            Meal Plan (Optional)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">
                Meal Plan
              </label>
              <select
                name="mealPlanId"
                value={formData.mealPlanId}
                onChange={handleChange}
                className="input-field w-full px-4 py-2 rounded-xl bg-white/50 border border-gray-200"
              >
                <option value="">-- No meal plan --</option>
                {mealPlans?.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — ৳{p.price} ({p.pricingType.replace(/_/g, " ")})
                  </option>
                ))}
              </select>
              {plansLoading && (
                <p className="text-xs text-gray-500">Loading plans...</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                Meal Guest Count
                <span
                  title="Leave 0 to use the total guest count"
                  className="text-gray-400 cursor-help"
                >
                  <Info className="w-3.5 h-3.5" />
                </span>
              </label>
              <input
                type="number"
                name="mealGuestCount"
                min="0"
                value={formData.mealGuestCount}
                onChange={handleChange}
                disabled={!formData.mealPlanId}
                className="input-field w-full px-4 py-2 rounded-xl bg-white/50 border border-gray-200 disabled:opacity-50"
                placeholder="0 = use total guest count"
              />
              {formData.mealPlanId && (
                <p className="text-xs text-gray-400">
                  Effective meal guests: <strong>{effectiveMealGuests}</strong>
                  {formData.mealGuestCount === 0 && " (same as guest count)"}
                </p>
              )}
            </div>
          </div>

          {selectedMealPlan && (
            <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-100 flex flex-wrap gap-3 text-sm">
              <span className="text-indigo-700 font-semibold">
                {selectedMealPlan.name}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-600 text-xs font-medium capitalize">
                {selectedMealPlan.type}
              </span>
              <span className="text-indigo-600 text-xs">
                ৳{selectedMealPlan.price} ×{" "}
                {PRICING_HELP[selectedMealPlan.pricingType] ??
                  selectedMealPlan.pricingType}
              </span>
              {selectedMealPlan.items.length > 0 && (
                <span className="text-gray-500 text-xs">
                  Items:{" "}
                  {selectedMealPlan.items
                    .filter((i) => i.isActive)
                    .map((i) => i.name)
                    .join(", ")}
                </span>
              )}
            </div>
          )}
        </div>

        {/* ── Financials ─────────────────────────────────────────── */}
        <div className="glass-card rounded-2xl border border-white/40 p-6 shadow-xl space-y-4 md:col-span-2">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-green-500" />
            Payment &amp; Billing
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">
                Price / Night (৳)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-500">৳</span>
                <input
                  type="number"
                  name="roomPrice"
                  min="0"
                  step="0.01"
                  value={formData.roomPrice}
                  onChange={handleChange}
                  className="input-field w-full pl-8 pr-4 py-2 rounded-xl bg-white/50 border border-gray-200"
                />
              </div>
              {selectedRoom && (
                <p className="text-xs text-emerald-600">
                  Default: ৳{selectedRoom.initialPrice?.toLocaleString()}/night
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">
                Discount (৳)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-500">৳</span>
                <input
                  type="number"
                  name="discount"
                  min="0"
                  value={formData.discount}
                  onChange={handleChange}
                  className="input-field w-full pl-8 pr-4 py-2 rounded-xl bg-white/50 border border-gray-200"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">
                Initial Payment (৳)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-500">৳</span>
                <input
                  type="number"
                  name="paid"
                  min="0"
                  value={formData.paid}
                  onChange={handleChange}
                  className="input-field w-full pl-8 pr-4 py-2 rounded-xl bg-white/50 border border-gray-200"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">
                Nights
              </label>
              <input
                type="number"
                name="numberOfNights"
                min="1"
                value={formData.numberOfNights}
                onChange={handleChange}
                className="input-field w-full px-4 py-2 rounded-xl bg-white/50 border border-gray-200"
              />
            </div>
          </div>

          {/* Price preview */}
          <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
            <p className="text-xs font-bold text-blue-700 uppercase tracking-widest mb-3">
              Booking Preview
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-gray-500 text-xs">Room Subtotal</p>
                <p className="font-bold text-gray-900">
                  ৳{roomSubtotal.toLocaleString()}
                </p>
                <p className="text-xs text-gray-400">
                  ৳{formData.roomPrice} × {formData.numberOfNights}n
                </p>
              </div>
              <div>
                <p className="text-gray-500 text-xs">Meal Subtotal</p>
                <p className="font-bold text-indigo-700">
                  ৳{mealSubtotal.toLocaleString()}
                </p>
                <p className="text-xs text-gray-400">
                  {selectedMealPlan
                    ? `৳${selectedMealPlan.price} × ${PRICING_HELP[selectedMealPlan.pricingType]}`
                    : "No meal plan"}
                </p>
              </div>
              <div>
                <p className="text-gray-500 text-xs">After Discount</p>
                <p className="font-bold text-gray-900">
                  ৳{total.toLocaleString()}
                </p>
                {formData.discount > 0 && (
                  <p className="text-xs text-green-600">
                    -৳{formData.discount}
                  </p>
                )}
              </div>
              <div>
                <p className="text-gray-500 text-xs">Balance Due</p>
                <p
                  className={`font-bold text-xl ${balance > 0 ? "text-red-600" : "text-green-600"}`}
                >
                  ৳{balance.toLocaleString()}
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3 italic">
              * Preview is approximate. Confirmed totals come from the server
              after saving.
            </p>
          </div>
        </div>

        {/* ── Buttons ─────────────────────────────────────────────── */}
        <div className="md:col-span-2 flex justify-end gap-4">
          <Button
            variant="secondary"
            onClick={() => navigate("/rooms/bookings")}
            type="button"
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            loading={creating}
            type="submit"
            icon={<CheckCircle className="w-4 h-4" />}
          >
            Confirm Booking
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateRoomBookingPage;
