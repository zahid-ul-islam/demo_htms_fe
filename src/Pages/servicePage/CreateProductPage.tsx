import {SharedSubcategories} from "../../components/services-component/SharedSubcategories";
import React, { useState, useMemo, useEffect } from "react";
import { useGetCategories } from "../../hooks/useGetCategories";
import { useGetServiceList } from "../../hooks/useGetServiceList";
import { useCreateProduct } from "../../hooks/useCreateProduct";
import { toast } from "react-toastify";
import { Tags, HandPlatter, Banknote, FileText, Package, Layers } from "lucide-react";
import { extractApiErrorMessage } from "../../utils/apiError";
import { MAX_TOTAL_IMAGE_PAYLOAD_BYTES, MAX_IMAGES_PER_ITEM } from "../../config/uploadLimits";
import ImageUploadField from "../../components/common/ImageUploadField";

const CreateProductPage: React.FC = () => {
  // Fetch services
  const { data: servicesData, isLoading: isLoadingServices } =
    useGetServiceList({ limit: 100, page: 1, sortOrder: "asc" });
  const serviceOptions = useMemo(
    () => (servicesData?.data || []).map((t) => ({ id: t.id, name: t.name })),
    [servicesData]
  );

  // Fetch categories based on selected service
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const { data: categoriesData, isLoading: isLoadingCategories } =
    useGetCategories(selectedServiceId, 1, 9999);

  const {
    mutateAsync: createProduct,
    isPending: isCreatingProduct,
    isSuccess,
  } = useCreateProduct();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState(0);
  const [images, setImages] = useState<string[]>([]);
  // selectedRootCategoryId: the root category the user picks in the first select
  const [selectedRootCategoryId, setSelectedRootCategoryId] = useState("");
  // selectedSubCategoryId: the sub-category the user optionally picks ("" = place directly in root)
  const [sharedIds,setSharedIds]=useState<string[]>([]);
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  // Split categories into roots and a children-by-parent map
  const allCategories = useMemo(() => categoriesData?.items || [], [categoriesData]);

  const rootCategories = useMemo(
    () => allCategories.filter((c) => !c.parentId && c.kind !== "SUB"),
    [allCategories]
  );

  const childrenByParent = useMemo(() => {
    const map: Record<string, typeof allCategories> = {};
    allCategories.forEach((c) => {
      if (c.parentId) {
        if (!map[c.parentId]) map[c.parentId] = [];
        map[c.parentId].push(c);
      }
    });
    return map;
  }, [allCategories]);

  // Sub-categories of the currently selected root
  const subCategoriesOfRoot = useMemo(
    () => (selectedRootCategoryId ? childrenByParent[selectedRootCategoryId] || [] : []),
    [selectedRootCategoryId, childrenByParent]
  );

  const hasSubCategories = subCategoriesOfRoot.length > 0;

  // The effective categoryId to submit: sub-cat if chosen, otherwise root
  const effectiveCategoryId = selectedSubCategoryId || selectedRootCategoryId;

  // The effective CategoryItem for hotelId / serviceId lookup
  const effectiveCategory = useMemo(
    () => allCategories.find((c) => c.id === effectiveCategoryId),
    [allCategories, effectiveCategoryId]
  );

  // Reset sub-category selection when root changes
  useEffect(() => {
    setSelectedSubCategoryId("");
  }, [selectedRootCategoryId]);

  const handleImagesChange = (updatedImages: string[]) => {
    setImageError(null);
    setImages(updatedImages);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setImageError(null);

    if (!name.trim()) { setError("Product name is required"); return; }
    if (!description.trim()) { setError("Description is required"); return; }
    if (price <= 0) { setError("Price must be greater than 0"); return; }
    if (!selectedRootCategoryId) { setError("Category is required"); return; }
    if (!selectedServiceId) { setError("Service is required"); return; }
    if (!effectiveCategory) { setError("Invalid category selected"); return; }

    // Pre-validate total image payload size before making any network request.
    if (images.length > MAX_IMAGES_PER_ITEM) {
      const msg = `You can upload at most ${MAX_IMAGES_PER_ITEM} images per product.`;
      setImageError(msg);
      return;
    }
    const totalPayloadBytes = images.reduce((sum, img) => sum + img.length, 0);
    if (totalPayloadBytes > MAX_TOTAL_IMAGE_PAYLOAD_BYTES) {
      const msg = "Images are too large. Please use smaller images (total under 15 MB after compression).";
      setImageError(msg);
      return;
    }

    try {
      await createProduct({
        name: name.trim(),
        description: description.trim(),
        price,
        images: images.length ? images : [],
        categoryId: effectiveCategoryId,
        ...(effectiveCategory.kind==="MAIN" ? {subcategoryIds:sharedIds}:{}),
        serviceId: effectiveCategory.serviceId,
        hotelId: effectiveCategory.hotelId,
      });
      // Reset form
      setName("");
      setDescription("");
      setPrice(0);
      setImages([]);
      setSelectedRootCategoryId("");
      setSelectedSubCategoryId("");
      setSelectedServiceId("");
      setSharedIds([]);
    } catch (err) {
      const message = extractApiErrorMessage(err);
      setError(message);
      toast.error(message);
    }
  };

  useEffect(() => {
    if (isSuccess) toast.success("Product created successfully!");
    // isError toast is handled in the catch block with extractApiErrorMessage
  }, [isSuccess]);

  return (
    <div className="max-w-xl mx-auto py-6 px-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Create New Product</h1>
        <p className="text-gray-500 text-sm mt-1">Add a new item to your service catalog</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg border border-red-200">
              {error}
            </div>
          )}

          {/* Service & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                <HandPlatter className="w-4 h-4 text-gray-400" />
                Service
              </label>
              <select
                value={selectedServiceId}
                onChange={(e) => {
                  setSelectedServiceId(e.target.value);
                  setSharedIds([]);
                  setSelectedRootCategoryId("");
                  setSelectedSubCategoryId("");
                }}
                className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors text-gray-900"
                disabled={isLoadingServices}
              >
                <option value="" disabled>
                  {isLoadingServices ? "Loading..." : "Select service"}
                </option>
                {serviceOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>{opt.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                <Tags className="w-4 h-4 text-gray-400" />
                Category
              </label>
              <select
                value={selectedRootCategoryId}
                onChange={(e) => setSelectedRootCategoryId(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors text-gray-900"
                disabled={isLoadingCategories || !selectedServiceId}
              >
                <option value="" disabled>
                  {!selectedServiceId
                    ? "Select service first"
                    : isLoadingCategories
                    ? "Loading..."
                    : "Select category"}
                </option>
                {rootCategories.map((opt) => (
                  <option key={opt.id} value={opt.id}>{opt.name}</option>
                ))}
              </select>
            </div>
          </div>

          {effectiveCategory?.kind==="MAIN" && <SharedSubcategories key={selectedServiceId} main={effectiveCategory} items={allCategories} value={sharedIds} onChange={setSharedIds}/>}

          {/* Optional sub-category select — only shown when the chosen root has children */}
          {selectedRootCategoryId && hasSubCategories && (
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                <Layers className="w-4 h-4 text-gray-400" />
                Sub-category
                <span className="ml-1 text-xs font-normal text-gray-400">(optional)</span>
              </label>
              <select
                value={selectedSubCategoryId}
                onChange={(e) => setSelectedSubCategoryId(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors text-gray-900"
              >
                {/* Default: place directly in the root category */}
                <option value="">
                  None — place directly in this category
                </option>
                {subCategoriesOfRoot.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {/* "Breakfast → Continental" style label for clarity */}
                    {rootCategories.find((r) => r.id === selectedRootCategoryId)?.name} → {sub.name}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-1.5">
                Leave as "None" to place the product directly under the root category.
              </p>
            </div>
          )}

          {/* Name & Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                <Package className="w-4 h-4 text-gray-400" />
                Product Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors text-gray-900 placeholder-gray-400"
                placeholder="e.g., Cheese Burger"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                <Banknote className="w-4 h-4 text-gray-400" />
                Price (৳)
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors text-gray-900 placeholder-gray-400"
                placeholder="0.00"
                min="0"
                step="0.01"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
              <FileText className="w-4 h-4 text-gray-400" />
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors text-gray-900 placeholder-gray-400 resize-none"
              placeholder="Describe the product..."
              rows={3}
            />
          </div>

          {/* Images — reusable field with previews and per-image remove */}
          <ImageUploadField
            images={images}
            onChange={handleImagesChange}
            error={imageError}
            label="Images (Optional)"
            accent="blue"
            disabled={isCreatingProduct}
          />

          {/* Submit */}
          <button
            type="submit"
            disabled={isCreatingProduct}
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {isCreatingProduct ? "Creating..." : "Create Product"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateProductPage;
