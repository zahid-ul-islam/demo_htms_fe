import React, { useEffect, useMemo, useState } from "react";
import { useGetServiceList } from "../../hooks/useGetServiceList";
import { useCreateCategory } from "../../hooks/useCreateCategory";
import { useGetCategories } from "../../hooks/useGetCategories";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";
import { Tags, HandPlatter, Upload, Layers } from "lucide-react";
import { extractApiErrorMessage } from "../../utils/apiError";
import { MAX_TOTAL_IMAGE_PAYLOAD_BYTES, MAX_IMAGES_PER_ITEM } from "../../config/uploadLimits";

const CreateCategoryPage: React.FC = () => {
  const { user } = useAuth();
  const { data, isLoading } = useGetServiceList({
    limit: 5000,
    page: 1,
    sortOrder: "asc",
  });
  const serviceOptions = useMemo(
    () => (data?.data || []).map((t) => ({ id: t.id, name: t.name })),
    [data]
  );
  const { mutateAsync, isPending, isSuccess } = useCreateCategory();

  const [name, setName] = useState("");
  const [serviceId, setServiceId] = useState("");
  const shared = data?.data.find(s=>s.id===serviceId)?.sharedMenu;
  const [kind,setKind]=useState<"MAIN"|"SUB">("MAIN");
  const [parentId, setParentId] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Fetch categories for the selected service so we can offer root categories as parent options
  const { data: categoriesData } = useGetCategories(serviceId || undefined, 1, 9999);

  // Root categories = categories with no parentId (top-level)
  const rootCategories = useMemo(
    () => (categoriesData?.items || []).filter((c) => !c.parentId && c.kind!=="SUB"),
    [categoriesData]
  );

  // Reset parentId whenever the service changes
  const handleServiceChange = (newServiceId: string) => {
    setServiceId(newServiceId);
    setKind("MAIN");
    setParentId("");
  };

  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) {
      setImages([]);
      return;
    }
    const readers: Promise<string>[] = Array.from(files).map(
      (file) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = (err) => reject(err);
          reader.readAsDataURL(file);
        })
    );
    Promise.all(readers)
      .then(setImages)
      .catch(() => setError("Failed to read images"));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    if (!serviceId) {
      setError("Service is required");
      return;
    }
    if (!user?.hotelId) {
      setError("Hotel ID not found. Please log in again.");
      return;
    }

    // Pre-validate total image payload size before any network request
    if (images.length > MAX_IMAGES_PER_ITEM) {
      setError(`You can upload at most ${MAX_IMAGES_PER_ITEM} images per category.`);
      return;
    }
    const totalPayloadBytes = images.reduce((sum, img) => sum + img.length, 0);
    if (totalPayloadBytes > MAX_TOTAL_IMAGE_PAYLOAD_BYTES) {
      setError('Images are too large. Please use smaller images (total under 15 MB after compression).');
      return;
    }

    try {
      // Build payload — only include parentId key when a parent is actually chosen
      const payload: Parameters<typeof mutateAsync>[0] = {
        name: name.trim(),
        serviceId,
        hotelId: user.hotelId,
        images: images.length ? images : undefined,
      };
      if(shared) payload.kind=kind;
      else if (parentId) {
        payload.parentId = parentId;
      }
      await mutateAsync(payload);
      setName("");
      setServiceId("");
      setParentId("");
      setImages([]);
    } catch (err) {
      const message = extractApiErrorMessage(err);
      setError(message);
      toast.error(message);
    }
  };

  useEffect(() => {
    if (isSuccess) {
      toast.success("Category created successfully!");
    }
    // isError toast is handled in the catch block with extractApiErrorMessage
  }, [isSuccess]);

  return (
    <div className="max-w-xl mx-auto py-6 px-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Create New Category</h1>
        <p className="text-gray-500 text-sm mt-1">Organize your services by adding a category</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg border border-red-200">
              {error}
            </div>
          )}

          {/* Category Name */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
              <Tags className="w-4 h-4 text-gray-400" />
              Category Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors text-gray-900 placeholder-gray-400"
              placeholder="e.g., Breakfast, Spa Treatments"
            />
          </div>

          {/* Service Type */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
              <HandPlatter className="w-4 h-4 text-gray-400" />
              Service Type
            </label>
            <select
              value={serviceId}
              onChange={(e) => handleServiceChange(e.target.value)}
              className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors text-gray-900"
              disabled={isLoading}
            >
              <option value="" disabled>
                {isLoading ? "Loading services..." : "Select a service"}
              </option>
              {serviceOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name}
                </option>
              ))}
            </select>
          </div>

          {/* Parent Category (optional) — shown only after a service is selected */}
          {shared && <label className="block text-sm font-medium text-gray-700">Category type
            <select className="block w-full mt-2 rounded-lg border border-gray-300 px-3 py-2" value={kind} onChange={e=>setKind(e.target.value==="SUB"?"SUB":"MAIN")}>
              <option value="MAIN">Main category</option>
              <option value="SUB">Shared subcategory (entire menu)</option>
            </select>
          </label>}
          {serviceId && !shared && (
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                <Layers className="w-4 h-4 text-gray-400" />
                Parent Category
                <span className="ml-1 text-xs font-normal text-gray-400">(optional)</span>
              </label>
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors text-gray-900"
              >
                <option value="">None (top-level category)</option>
                {rootCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-1.5">
                Sub-categories hold the products; a category can have only one level of sub-categories.
              </p>
            </div>
          )}

          {/* Images */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
              <Upload className="w-4 h-4 text-gray-400" />
              Images (Optional)
            </label>
            <div className="relative border border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-colors cursor-pointer">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImagesChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <Upload className="w-6 h-6 text-gray-400 mx-auto mb-1.5" />
              <p className="text-sm font-medium text-gray-700">
                {images.length > 0 ? `${images.length} image(s) selected` : "Click to upload"}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">PNG, JPG, GIF up to 5MB</p>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {isPending ? "Creating..." : "Create Category"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateCategoryPage;
