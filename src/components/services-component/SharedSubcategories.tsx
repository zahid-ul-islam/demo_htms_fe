import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Plus, Search, X } from "lucide-react";
import { isAxiosError } from "axios";
import api from "../../config/api";
import { CategoryItem } from "../../hooks/useGetCategories";
import { useCreateCategory } from "../../hooks/useCreateCategory";
import { extractApiErrorMessage } from "../../utils/apiError";
import { toast } from "react-toastify";

type Preview = {
  revision: string;
  mainCount: number;
  productCount: number;
  groups: { name: string; parents: string[]; ids: string[] }[];
};

export function MenuSetup({ serviceId, name }: { serviceId: string; name: string }) {
  const client = useQueryClient();
  const [preview, setPreview] = useState<Preview>();
  const setup = useMutation({
    mutationFn: async (review?: Preview) => {
      const path = "/categories/menu/" + serviceId;
      if (!review) {
        const { data } = await api.post<Preview>(path + "/preview");
        setPreview(data);
        return;
      }
      await api.post(path + "/enable", { revision: review.revision });
      await Promise.all(
        ["categories", "products", "service-list"].map((key) =>
          client.invalidateQueries({ queryKey: [key] }),
        ),
      );
      setPreview(undefined);
      toast.success("Shared food menu enabled");
    },
    onError: (error) => {
      setPreview(undefined);
      const detail = isAxiosError(error) ? error.response?.data?.message : null;
      toast.error(typeof detail === "string" ? detail : extractApiErrorMessage(error));
    },
  });
  return (
    <section className="rounded-xl border border-blue-100 bg-blue-50 p-4 space-y-3 text-sm">
      <h2 className="font-semibold text-gray-900">Shared food menu for {name}</h2>
      {!preview ? (
        <>
          <p>
            For food services only. Preview how existing subcategories can be reused across dishes.
          </p>
          <button
            type="button"
            disabled={setup.isPending}
            onClick={() => setup.mutate(undefined)}
            className="text-blue-700 font-semibold"
          >
            Preview setup
          </button>
        </>
      ) : (
        <>
          <p>
            {preview.mainCount} main categories · {preview.productCount} products ·{" "}
            {preview.groups.length} shared subcategories
          </p>
          <p>
            Existing child categories become shared filters. Matching names merge across categories.
            Check each group below. Cancel and rename any entries with different meanings first.
          </p>
          <ul className="max-h-56 overflow-y-auto divide-y divide-blue-100">
            {preview.groups.map((g) => (
              <li key={g.ids[0]} className="py-2">
                <strong>{g.name}</strong> · {g.parents.join(", ")}{" "}
                {g.ids.length > 1 && (
                  <span className="text-amber-800">({g.ids.length} entries merge)</span>
                )}
              </li>
            ))}
          </ul>
          <p className="font-medium">
            This changes the service for all guests and cannot be undone here.
          </p>
          <button
            type="button"
            disabled={setup.isPending}
            onClick={() => setup.mutate(preview)}
            className="rounded-lg bg-blue-700 text-white px-4 py-2 disabled:opacity-50"
          >
            {setup.isPending ? "Enabling…" : "Enable shared menu"}
          </button>
          <button
            type="button"
            disabled={setup.isPending}
            onClick={() => setPreview(undefined)}
            className="ml-4"
          >
            Cancel
          </button>
        </>
      )}
    </section>
  );
}

const normalized = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();

export function SharedSubcategories({
  main,
  items,
  value,
  onChange,
}: {
  main: CategoryItem;
  items: CategoryItem[];
  value: string[];
  onChange: (ids: string[]) => void;
}) {
  const [search, setSearch] = useState("");
  const create = useCreateCategory();
  const options = items.filter((item) => item.kind === "SUB");
  const query = normalized(search);
  const exact = options.find((item) => normalized(item.name) === query);
  const toggle = (id: string) =>
    onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  const add = async () => {
    if (!query || create.isPending) return;
    if (exact) {
      if (!value.includes(exact.id)) toggle(exact.id);
      setSearch("");
      return;
    }
    try {
      const result = await create.mutateAsync({
        name: search.trim(),
        kind: "SUB",
        serviceId: main.serviceId,
        hotelId: main.hotelId,
      });
      onChange([...new Set([...value, result.data.id])]);
      setSearch("");
    } catch (error) {
      toast.error(extractApiErrorMessage(error));
    }
  };
  return (
    <fieldset disabled={create.isPending} className="space-y-2">
      <legend className="text-sm font-medium text-gray-700">
        Shared subcategories ({value.length})
      </legend>
      <div className="flex gap-2 items-center rounded-lg border border-gray-300 bg-white px-3">
        <Search className="w-4 h-4 text-gray-500" />
        <input
          aria-label="Search shared subcategories"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search all food subcategories"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void add();
            }
          }}
          className="min-w-0 flex-1 py-2 text-sm outline-none"
        />
        {search && (
          <button type="button" aria-label="Clear search" onClick={() => setSearch("")}>
            <X size={16} />
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
        {options
          .filter((item) => value.includes(item.id) || normalized(item.name).includes(query))
          .map((item) => {
            const selected = value.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggle(item.id)}
                className={
                  "rounded-full border px-3 py-1.5 text-sm flex items-center gap-1 " +
                  (selected
                    ? "border-blue-600 bg-blue-50 text-blue-800"
                    : "border-gray-200 text-gray-700 hover:border-blue-400")
                }
              >
                {selected && <Check size={14} />}
                {item.name}
              </button>
            );
          })}
      </div>
      {query && !exact && (
        <button
          type="button"
          onClick={() => void add()}
          className="flex items-center text-blue-700 text-sm font-semibold gap-1"
        >
          <Plus size={16} />
          {create.isPending ? "Creating…" : "Create “" + search.trim() + "”"}
        </button>
      )}
      <p className="text-xs text-gray-500">
        Select any number. Type a new name to create a filter for this service.
      </p>
    </fieldset>
  );
}
