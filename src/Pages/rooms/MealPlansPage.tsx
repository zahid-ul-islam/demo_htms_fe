import React, { useState, useMemo } from "react";
import {
  UtensilsCrossed,
  Plus,
  Edit,
  Trash2,
  ChevronDown,
  ChevronUp,
  Search,
  X,
  CheckCircle,
  XCircle,
  ToggleRight,
  ListChecks,
} from "lucide-react";
import { useGetMealPlans, MealPlan, MealItem } from "../../hooks/useGetMealPlans";
import { useCreateMealPlan } from "../../hooks/useCreateMealPlan";
import { useUpdateMealPlan } from "../../hooks/useUpdateMealPlan";
import { useDeleteMealPlan } from "../../hooks/useDeleteMealPlan";
import { useMealPlanItems } from "../../hooks/useMealPlanItems";
import Loading from "../../components/common/Loading";
import ConfirmDeleteModal from "../../components/common/ConfirmDeleteModal";
import Button from "../../components/common/Button";

// ─── helpers ──────────────────────────────────────────────────────────────────
const PRICING_LABELS: Record<string, string> = {
  per_booking: "Per Booking",
  per_night: "Per Night",
  per_guest: "Per Guest",
  per_guest_per_night: "Per Guest / Night",
};
const TYPE_LABELS: Record<string, string> = {
  package: "Package",
  buffet: "Buffet",
};

function pricingHelp(pt: string) {
  const map: Record<string, string> = {
    per_booking: "One flat fee per booking",
    per_night: "Fee × number of nights",
    per_guest: "Fee × meal guests",
    per_guest_per_night: "Fee × meal guests × nights",
  };
  return map[pt] ?? pt;
}

// ─── Item row in the items panel ──────────────────────────────────────────────
const ItemRow: React.FC<{
  item: MealItem;
  planId: string;
  onRefresh: () => void;
}> = ({ item, planId, onRefresh }) => {
  const { updateItem, removeItem, loading } = useMealPlanItems();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const [desc, setDesc] = useState(item.description ?? "");

  const save = async () => {
    await updateItem(planId, item.id, { name, description: desc });
    setEditing(false);
    onRefresh();
  };
  const toggle = () =>
    updateItem(planId, item.id, { isActive: !item.isActive }, onRefresh);
  const del = () => removeItem(planId, item.id, onRefresh);

  if (editing) {
    return (
      <div className="flex flex-col gap-2 p-3 bg-blue-50 rounded-xl border border-blue-200">
        <input
          className="px-3 py-1.5 rounded-lg border border-blue-300 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Item name"
        />
        <input
          className="px-3 py-1.5 rounded-lg border border-blue-300 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Description (optional)"
        />
        <div className="flex gap-2">
          <button
            onClick={save}
            disabled={loading}
            className="px-3 py-1 text-xs bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            Save
          </button>
          <button
            onClick={() => setEditing(false)}
            className="px-3 py-1 text-xs bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border ${
        item.isActive
          ? "bg-white border-gray-200"
          : "bg-gray-50 border-gray-100 opacity-60"
      }`}
    >
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold ${item.isActive ? "text-gray-800" : "text-gray-500 line-through"}`}>
          {item.name}
        </p>
        {item.description && (
          <p className="text-xs text-gray-400 truncate">{item.description}</p>
        )}
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        <button
          onClick={toggle}
          disabled={loading}
          title={item.isActive ? "Deactivate" : "Activate"}
          className={`p-1.5 rounded-lg transition-colors disabled:opacity-50 ${
            item.isActive
              ? "text-green-600 hover:bg-green-50"
              : "text-gray-400 hover:bg-gray-100"
          }`}
        >
          {item.isActive ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
        </button>
        <button
          onClick={() => setEditing(true)}
          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
        >
          <Edit className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={del}
          disabled={loading}
          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

// ─── Items Panel (expanded below a plan row) ──────────────────────────────────
const ItemsPanel: React.FC<{ plan: MealPlan; onRefresh: () => void }> = ({
  plan,
  onRefresh,
}) => {
  const { addItem, loading } = useMealPlanItems();
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const handleAdd = async () => {
    if (!newName.trim()) return;
    await addItem(plan.id, { name: newName.trim(), description: newDesc.trim() || undefined });
    setNewName("");
    setNewDesc("");
    onRefresh();
  };

  return (
    <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 space-y-4">
      <h5 className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
        <ListChecks className="w-3.5 h-3.5" /> Menu Items ({plan.items.length})
      </h5>

      <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar pr-1">
        {plan.items.length === 0 ? (
          <p className="text-xs text-gray-400 italic">No items yet. Add some below.</p>
        ) : (
          plan.items.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              planId={plan.id}
              onRefresh={onRefresh}
            />
          ))
        )}
      </div>

      {/* Add new item */}
      <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-gray-200">
        <input
          className="flex-1 px-3 py-1.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 bg-white"
          placeholder="Item name *"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <input
          className="flex-1 px-3 py-1.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 bg-white"
          placeholder="Description (optional)"
          value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
        />
        <button
          onClick={handleAdd}
          disabled={loading || !newName.trim()}
          className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors flex-shrink-0"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>
    </div>
  );
};

// ─── Plan Create / Edit Form Modal ────────────────────────────────────────────
const PlanFormModal: React.FC<{
  plan?: MealPlan | null;
  onClose: () => void;
  onRefresh: () => void;
}> = ({ plan, onClose, onRefresh }) => {
  const { createMealPlan, loading: creating } = useCreateMealPlan();
  const { updateMealPlan, loading: updating } = useUpdateMealPlan();

  const [form, setForm] = useState({
    name: plan?.name ?? "",
    description: plan?.description ?? "",
    type: plan?.type ?? "package",
    pricingType: plan?.pricingType ?? "per_booking",
    price: plan?.price ?? 0,
  });
  const [formError, setFormError] = useState<string | null>(null);

  const isEdit = !!plan;
  const loading = creating || updating;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        description: form.description || undefined,
      };
      if (isEdit) {
        await updateMealPlan(plan!.id, payload, () => {
          onRefresh();
          onClose();
        });
      } else {
        await createMealPlan(payload, () => {
          onRefresh();
          onClose();
        });
      }
    } catch (err: any) {
      setFormError(err?.message ?? "Something went wrong");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
      <div className="glass-card rounded-2xl border border-white/40 shadow-2xl w-full max-w-md bg-white overflow-hidden animate-scaleIn">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-5 flex justify-between items-center">
          <h3 className="text-xl font-bold text-white">
            {isEdit ? "Edit Meal Plan" : "Create Meal Plan"}
          </h3>
          <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {formError && (
            <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm border border-red-200">
              {formError}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-700">Plan Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              placeholder="e.g. Continental Breakfast"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-700">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-none h-20"
              placeholder="Optional description..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              >
                <option value="package">Package</option>
                <option value="buffet">Buffet</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700">Price (৳) *</label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-700">Pricing Type</label>
            <select
              value={form.pricingType}
              onChange={(e) => setForm({ ...form, pricingType: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              <option value="per_booking">Per Booking — flat fee</option>
              <option value="per_night">Per Night — fee × nights</option>
              <option value="per_guest">Per Guest — fee × guests</option>
              <option value="per_guest_per_night">Per Guest / Night — fee × guests × nights</option>
            </select>
            <p className="text-xs text-gray-400">{pricingHelp(form.pricingType)}</p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
            <Button variant="primary" type="submit" loading={loading} icon={<CheckCircle className="w-4 h-4" />}>
              {isEdit ? "Save Changes" : "Create Plan"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const MealPlansPage: React.FC = () => {
  const { data: plans, loading, error, refetch } = useGetMealPlans();
  const { updateMealPlan } = useUpdateMealPlan();
  const { deleteMealPlan, loading: deleting } = useDeleteMealPlan();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "inactive">("all");
  const [expandedPlanId, setExpandedPlanId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MealPlan | null>(null);
  const [planToDelete, setPlanToDelete] = useState<MealPlan | null>(null);

  const filtered = useMemo(() => {
    if (!plans) return [];
    return plans.filter((p) => {
      const matchSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.description ?? "").toLowerCase().includes(search.toLowerCase());
      const matchType = typeFilter === "all" || p.type === typeFilter;
      const matchActive =
        activeFilter === "all" ||
        (activeFilter === "active" ? p.isActive : !p.isActive);
      return matchSearch && matchType && matchActive;
    });
  }, [plans, search, typeFilter, activeFilter]);

  const handleToggleActive = (plan: MealPlan) => {
    updateMealPlan(plan.id, { isActive: !plan.isActive }, refetch);
  };

  const confirmDelete = async () => {
    if (!planToDelete) return;
    await deleteMealPlan(planToDelete.id, () => {
      setPlanToDelete(null);
      refetch();
    });
  };

  if (loading && !plans) return <Loading message="Loading meal plans..." size="large" />;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="glass-card rounded-2xl border border-white/40 p-5 md:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-1">
              Meal Plans
            </h1>
            <p className="text-sm text-gray-600 font-medium">
              Manage meal packages and buffets for room bookings
            </p>
          </div>
          <Button
            variant="primary"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => { setEditingPlan(null); setShowForm(true); }}
          >
            New Plan
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 text-red-600 border border-red-200">{error}</div>
      )}

      {/* Filters */}
      <div className="glass-card rounded-2xl border border-white/40 p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-2 bg-white/70 rounded-xl px-3 py-2 border border-white/60 flex-1 min-w-0">
          <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <input
            className="bg-transparent outline-none text-gray-700 placeholder-gray-400 text-sm w-full"
            placeholder="Search plans..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch("")} className="text-gray-400 hover:text-gray-600">
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-white/70 rounded-xl px-3 py-2 border border-white/60 text-sm text-gray-700 outline-none"
        >
          <option value="all">All Types</option>
          <option value="package">Package</option>
          <option value="buffet">Buffet</option>
        </select>

        <select
          value={activeFilter}
          onChange={(e) => setActiveFilter(e.target.value as any)}
          className="bg-white/70 rounded-xl px-3 py-2 border border-white/60 text-sm text-gray-700 outline-none"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Plans List */}
      <div className="space-y-4">
        {!loading && filtered.length === 0 && (
          <div className="glass-card rounded-2xl border border-white/40 p-12 text-center">
            <UtensilsCrossed className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No meal plans found.</p>
            <button
              onClick={() => { setSearch(""); setTypeFilter("all"); setActiveFilter("all"); }}
              className="text-indigo-600 text-sm hover:underline mt-1"
            >
              Clear filters
            </button>
          </div>
        )}

        {filtered.map((plan) => (
          <div
            key={plan.id}
            className="glass-card rounded-2xl border border-white/40 shadow-md overflow-hidden"
          >
            {/* Plan header row */}
            <div className="bg-white/50 backdrop-blur-sm p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                {/* Icon + name */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md flex-shrink-0">
                    <UtensilsCrossed className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-gray-900 text-base">{plan.name}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${plan.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                        {plan.isActive ? "Active" : "Inactive"}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-100 text-indigo-700 uppercase tracking-wider">
                        {TYPE_LABELS[plan.type] ?? plan.type}
                      </span>
                    </div>
                    {plan.description && (
                      <p className="text-xs text-gray-500 truncate mt-0.5">{plan.description}</p>
                    )}
                  </div>
                </div>

                {/* Price + pricing type */}
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <div className="text-right">
                    <div className="font-bold text-gray-900 text-lg">৳{plan.price.toLocaleString()}</div>
                    <div className="text-xs text-gray-400">{PRICING_LABELS[plan.pricingType] ?? plan.pricingType}</div>
                  </div>
                  <div className="text-xs text-gray-400 bg-gray-100 rounded-lg px-2 py-1">
                    {plan.items.length} item{plan.items.length !== 1 ? "s" : ""}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleToggleActive(plan)}
                    title={plan.isActive ? "Deactivate plan" : "Activate plan"}
                    className={`p-2 rounded-lg transition-colors ${plan.isActive ? "text-green-600 hover:bg-green-50" : "text-gray-400 hover:bg-gray-100"}`}
                  >
                    <ToggleRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => { setEditingPlan(plan); setShowForm(true); }}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit plan"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setPlanToDelete(plan)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete plan"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() =>
                      setExpandedPlanId(expandedPlanId === plan.id ? null : plan.id)
                    }
                    className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Manage items"
                  >
                    {expandedPlanId === plan.id ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Expandable items panel */}
            {expandedPlanId === plan.id && (
              <ItemsPanel plan={plan} onRefresh={refetch} />
            )}
          </div>
        ))}
      </div>

      {/* Create / Edit Modal */}
      {showForm && (
        <PlanFormModal
          plan={editingPlan}
          onClose={() => { setShowForm(false); setEditingPlan(null); }}
          onRefresh={refetch}
        />
      )}

      {/* Delete confirm */}
      <ConfirmDeleteModal
        isOpen={!!planToDelete}
        onClose={() => setPlanToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Meal Plan"
        message={
          <>
            Delete <strong>{planToDelete?.name}</strong>? This cannot be undone.
            Existing bookings that used this plan will retain their snapshots.
          </>
        }
        isDeleting={deleting}
      />
    </div>
  );
};

export default MealPlansPage;
