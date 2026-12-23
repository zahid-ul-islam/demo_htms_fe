import {MenuSetup,SharedSubcategories} from "../../components/services-component/SharedSubcategories";
import React, { useState, useEffect, useMemo } from "react";
import { useGetServiceList } from "../../hooks/useGetServiceList";
import { useGetCategories, CategoryItem } from "../../hooks/useGetCategories";
import { useNavigate, useParams } from "react-router-dom";
import { useGetProducts, ProductItem } from "../../hooks/useGetProducts";
import { useUpdateCategory } from "../../hooks/useUpdateCategory";
import { useDeleteCategory } from "../../hooks/useDeleteCategory";
import { useUpdateProduct } from "../../hooks/useUpdateProduct";
import { useDeleteProduct } from "../../hooks/useDeleteProduct";
import { useUpdateService, UpdateServiceInput } from "../../hooks/useUpdateService";
import { useDeleteService } from "../../hooks/useDeleteService";
import ConfirmDeleteModal from "../../components/common/ConfirmDeleteModal";
import EditServiceModal from "../../components/services-component/EditServiceModal";
import { toast } from "react-toastify";
import ServiceFilter from "../../components/common/ServiceFilter";
import Loading from "../../components/common/Loading";
import { useAuth } from "../../context/AuthContext";
import { UserType } from "../../types/UserType";
import { extractApiErrorMessage } from "../../utils/apiError";
import { MAX_TOTAL_IMAGE_PAYLOAD_BYTES, MAX_IMAGES_PER_ITEM } from "../../config/uploadLimits";
import {
  LayoutGrid,
  Package,
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Layers,
  Edit,
  Trash2,
} from "lucide-react";

const ADMIN_TYPES: UserType[] = [
  UserType.SUPER_ADMIN,
  UserType.ADMIN,
  UserType.HOTEL_MANAGEMENT,
];

const ServiceListPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = ADMIN_TYPES.includes(user?.type as UserType);

  const { serviceId: paramServiceId, categoryId: paramCategoryId } = useParams<{
    serviceId: string;
    categoryId: string;
  }>();
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(
    paramServiceId || null
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    paramCategoryId || null
  );

  // Component-level state for the intermediate sub-category grid view.
  // null = show root categories; non-null = show sub-categories of that root id.
  const [viewingSubcatsOf, setViewingSubcatsOf] = useState<string | null>(null);

  useEffect(() => {
    setSelectedServiceId(paramServiceId || null);
    setSelectedCategoryId(paramCategoryId || null);
    setViewingSubcatsOf(null); // reset sub-cat view whenever the route changes
  }, [paramServiceId, paramCategoryId]);

  const { data, isLoading, isError } = useGetServiceList({
    search: selectedServiceId ? "" : search,
    limit:5000, page:1,
    sortOrder,
  });

  const { data: categoriesData, isLoading: isLoadingCategories } =
    useGetCategories(selectedServiceId || undefined);

  const currentService=data?.data.find(s=>s.id===selectedServiceId);
  const sharedItems=(categoriesData?.items??[]).filter(c=>c.kind==="SUB");
  // Split categories into roots and a children-by-parent lookup
  const rootCategories = useMemo(
    () => (categoriesData?.items || []).filter((c) => !c.parentId && c.kind!=="SUB"),
    [categoriesData]
  );
  const childrenByParent = useMemo(() => {
    const map: Record<string, CategoryItem[]> = {};
    (categoriesData?.items || []).forEach((c) => {
      if (c.parentId) {
        if (!map[c.parentId]) map[c.parentId] = [];
        map[c.parentId].push(c);
      }
    });
    return map;
  }, [categoriesData]);

  // Products for the selected leaf category (existing products view)
  const { data: productsData, isLoading: isLoadingProducts } = useGetProducts(
    selectedCategoryId || "",
    selectedServiceId || ""
  );

  // Direct products of a root category (shown in the sub-category drill-down view)
  const { data: directProductsData, isLoading: isLoadingDirectProducts } = useGetProducts(
    viewingSubcatsOf || "",
    selectedServiceId || ""
  );

  const { mutate: updateCategory, isPending: isUpdatingCategory } = useUpdateCategory();
  const { mutate: deleteCategory, isPending: isDeletingCategory } = useDeleteCategory();
  const { mutate: updateProduct, isPending: isUpdatingProduct } = useUpdateProduct();
  const { mutate: deleteProduct, isPending: isDeletingProduct } = useDeleteProduct();
  const { mutate: updateService, isPending: isUpdatingService } = useUpdateService();
  const { mutate: deleteService, isPending: isDeletingService } = useDeleteService();

  // --- Delete state ---
  const [deleteCategoryItem, setDeleteCategoryItem] = useState<{ id: string; name: string } | null>(null);
  const [deleteProductItem, setDeleteProductItem] = useState<{ id: string; name: string } | null>(null);
  const [deleteServiceItem, setDeleteServiceItem] = useState<{ id: string; name: string } | null>(null);

  // --- Edit state ---
  const [editCategoryItem, setEditCategoryItem] = useState<{ id: string; name: string } | null>(null);
  const [editProductItem, setEditProductItem] = useState<{
    id: string;
    name: string;
    price: number;
    categoryId:string;
    subcategoryIds:string[];
    description: string;
    images: string[];
  } | null>(null);
  const editMain=rootCategories.find(c=>c.id===editProductItem?.categoryId);
  const editingSub=sharedItems.find(c=>c.id===editCategoryItem?.id);
  const [editServiceItem, setEditServiceItem] = useState<{
    id: string;
    name: string;
    description: string;
    link: string;
    image?: string;
  } | null>(null);

  // --- Handlers: category ---
  const handleDeleteCategory = () => {
    if (deleteCategoryItem) {
      deleteCategory(deleteCategoryItem.id, {
        onSuccess: () => {
          toast.success("Category deleted successfully");
          setDeleteCategoryItem(null);
        },
        onError: (err) => toast.error(extractApiErrorMessage(err)),
      });
    }
  };

  const handleUpdateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (editCategoryItem) {
      updateCategory({ id: editCategoryItem.id, payload: { name: editCategoryItem.name } }, {
        onSuccess: () => {
          toast.success("Category updated successfully");
          setEditCategoryItem(null);
        },
        onError: (err) => toast.error(extractApiErrorMessage(err)),
      });
    }
  };

  // --- Handlers: product ---
  const handleDeleteProduct = () => {
    if (deleteProductItem) {
      deleteProduct(deleteProductItem.id, {
        onSuccess: () => {
          toast.success("Product deleted successfully");
          setDeleteProductItem(null);
        },
        onError: (err) => toast.error(extractApiErrorMessage(err)),
      });
    }
  };

  const handleUpdateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProductItem) return;

    // Pre-validate image limits before network request
    if (editProductItem.images.length > MAX_IMAGES_PER_ITEM) {
      toast.error(`You can upload at most ${MAX_IMAGES_PER_ITEM} images per product.`);
      return;
    }
    const totalPayloadBytes = editProductItem.images.reduce((sum, img) => sum + img.length, 0);
    if (totalPayloadBytes > MAX_TOTAL_IMAGE_PAYLOAD_BYTES) {
      toast.error('Images are too large. Please use smaller images (total under 15 MB after compression).');
      return;
    }

    updateProduct(
      {
        id: editProductItem.id,
        payload: {
          name: editProductItem.name,
          price: editProductItem.price,
          description: editProductItem.description,
          images: editProductItem.images,
          ...(editMain?.kind==="MAIN"?{categoryId:editMain.id,subcategoryIds:editProductItem.subcategoryIds}:{}),
        },
      },
      {
        onSuccess: () => {
          toast.success("Product updated successfully");
          setEditProductItem(null);
        },
        onError: (err) => toast.error(extractApiErrorMessage(err)),
      }
    );
  };

  // --- Handlers: service ---
  const handleDeleteService = () => {
    if (deleteServiceItem) {
      deleteService(
        { id: deleteServiceItem.id, kind: 'dynamic' },
        {
          onSuccess: () => {
            toast.success("Service deleted successfully");
            setDeleteServiceItem(null);
          },
          onError: (err) => toast.error(extractApiErrorMessage(err)),
        }
      );
    }
  };

  const handleUpdateService = (payload: UpdateServiceInput) => {
    if (editServiceItem) {
      updateService(
        { id: editServiceItem.id, kind: 'dynamic', payload },
        {
          onSuccess: () => {
            toast.success("Service updated successfully");
            setEditServiceItem(null);
          },
          onError: (err) => toast.error(extractApiErrorMessage(err)),
        }
      );
    }
  };

  // --- Navigation ---
  const handleServiceClick = (serviceId: string) => {
    navigate(`/services/${serviceId}`);
  };

  const handleCategoryClick = (categoryId: string, serviceId: string) => {
    navigate(`/services/${serviceId}/categories/${categoryId}`);
  };

  const handleBackToServices = () => {
    navigate("/services");
  };

  const handleBackToCategories = () => {
    navigate(`/services/${selectedServiceId}`);
  };

  const handleViewSubCategories = (rootCategoryId: string) => {
    setViewingSubcatsOf(rootCategoryId);
  };

  const handleBackFromSubCategories = () => {
    setViewingSubcatsOf(null);
  };

  // -------------------------------------------------------------------------
  // Product image edit helpers
  // -------------------------------------------------------------------------
  const handleProductImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const currentCount = editProductItem?.images.length ?? 0;
    if (currentCount + files.length > MAX_IMAGES_PER_ITEM) {
      toast.error(`You can upload at most ${MAX_IMAGES_PER_ITEM} images per product.`);
      e.target.value = '';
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
      .then((newImages) => {
        setEditProductItem((prev) => {
          if (!prev) return prev;
          const combined = [...prev.images, ...newImages];
          const totalBytes = combined.reduce((sum, img) => sum + img.length, 0);
          if (totalBytes > MAX_TOTAL_IMAGE_PAYLOAD_BYTES) {
            toast.error('Images are too large. Please use smaller images (total under 15 MB after compression).');
            return prev; // don't update state
          }
          return { ...prev, images: combined };
        });
      })
      .catch(() => toast.error("Failed to read image(s)"));
    e.target.value = '';
  };

  const handleProductImageRemove = (index: number) => {
    setEditProductItem((prev) => {
      if (!prev) return prev;
      const updated = prev.images.filter((_, i) => i !== index);
      return { ...prev, images: updated };
    });
  };

  // -------------------------------------------------------------------------
  // Modals
  // -------------------------------------------------------------------------
  const renderModals = () => (
    <>
      {/* --- Service modals --- */}
      <ConfirmDeleteModal
        isOpen={!!deleteServiceItem}
        onClose={() => setDeleteServiceItem(null)}
        onConfirm={handleDeleteService}
        title="Delete Service"
        message={
          <>
            Are you sure you want to delete <strong>"{deleteServiceItem?.name}"</strong>?
            Deleting this service will also delete all its categories and products. This action cannot be undone.
          </>
        }
        isDeleting={isDeletingService}
      />

      {editServiceItem && (
        <EditServiceModal
          isOpen={!!editServiceItem}
          onClose={() => setEditServiceItem(null)}
          onSave={handleUpdateService}
          isSaving={isUpdatingService}
          initialValues={editServiceItem}
          title="Edit Service"
        />
      )}

      {/* --- Category modals --- */}
      <ConfirmDeleteModal
        isOpen={!!deleteCategoryItem}
        onClose={() => setDeleteCategoryItem(null)}
        onConfirm={handleDeleteCategory}
        title="Delete Category"
        message={
          <>
            Are you sure you want to delete <strong>"{deleteCategoryItem?.name}"</strong>?{" "}
            Products using this category must be moved or unassigned first.{" "}
            <span className="text-amber-700 font-medium">
              If this category has sub-categories, they must be deleted first.
            </span>
          </>
        }
        isDeleting={isDeletingCategory}
      />

      {/* Edit Category Modal */}
      {editCategoryItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-scaleIn">
            <form onSubmit={handleUpdateCategory} className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Edit Category</h2>
              {editingSub && <p className="mb-3 text-sm text-amber-800">Renaming this shared subcategory will affect {editingSub.usageCount??0} dishes in this menu.</p>}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={editCategoryItem.name}
                  onChange={(e) => setEditCategoryItem({ ...editCategoryItem, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                  required
                />
              </div>
              <div className="flex gap-3 mt-6">
                <button type="button" onClick={() => setEditCategoryItem(null)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={isUpdatingCategory} className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 disabled:opacity-50 flex justify-center items-center">
                  {isUpdatingCategory ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- Product modals --- */}
      <ConfirmDeleteModal
        isOpen={!!deleteProductItem}
        onClose={() => setDeleteProductItem(null)}
        onConfirm={handleDeleteProduct}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteProductItem?.name}"? This action cannot be undone.`}
        isDeleting={isDeletingProduct}
      />

      {/* Edit Product Modal */}
      {editProductItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-scaleIn max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleUpdateProduct} className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Edit Product</h2>
              {editMain?.kind==="MAIN" && <div className="space-y-4 mb-4">
                <label className="block text-sm font-medium">Main category
                  <select className="block w-full mt-2 px-3 py-2 rounded-lg border border-gray-300" value={editMain.id}
                    onChange={e=>setEditProductItem({...editProductItem,categoryId:e.target.value})}>
                    {rootCategories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </label>
                <SharedSubcategories main={editMain} items={sharedItems} value={editProductItem.subcategoryIds}
                  onChange={ids=>setEditProductItem(old=>old && {...old,subcategoryIds:ids})}/>
              </div>}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={editProductItem.name}
                    onChange={(e) => setEditProductItem({ ...editProductItem, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price (৳)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editProductItem.price}
                    onChange={(e) => setEditProductItem({ ...editProductItem, price: Number(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={editProductItem.description}
                    onChange={(e) => setEditProductItem({ ...editProductItem, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none"
                    rows={3}
                    required
                  />
                </div>

                {/* Images section */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Images</label>

                  {/* Existing / selected image thumbnails */}
                  {editProductItem.images.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {editProductItem.images.map((img, idx) => (
                        <div key={idx} className="relative group">
                          <img
                            src={img}
                            alt={`Product image ${idx + 1}`}
                            className="h-20 w-20 object-cover rounded-lg border border-gray-200"
                          />
                          <button
                            type="button"
                            onClick={() => handleProductImageRemove(idx)}
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity shadow"
                            title="Remove image"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add images */}
                  <div className="relative border border-dashed border-gray-300 rounded-xl p-4 text-center hover:border-pink-400 hover:bg-pink-50/30 transition-colors cursor-pointer">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleProductImageAdd}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <p className="text-sm text-gray-600">
                      {editProductItem.images.length > 0
                        ? "Click to add more images"
                        : "Click to add images"}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">PNG, JPG, GIF</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button type="button" onClick={() => setEditProductItem(null)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={isUpdatingProduct} className="flex-1 px-4 py-2 bg-pink-600 text-white rounded-xl hover:bg-pink-700 disabled:opacity-50 flex justify-center items-center">
                  {isUpdatingProduct ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );

  const renderContent = () => {
    // 1. PRODUCTS VIEW
    if (selectedCategoryId && selectedServiceId) {
      if (isLoadingProducts) return <Loading message="Loading products..." size="large" />;

      return (
        <div className="space-y-6 animate-fadeIn p-4 sm:p-6">
          <div className="flex flex-col gap-4">
            <button
              onClick={handleBackToCategories}
              className="flex items-center gap-2 text-gray-500 hover:text-blue-600 transition-colors w-fit group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span>Back to Categories</span>
            </button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center shadow-md">
                <ShoppingBag className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold gradient-text bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
                  Products
                </h1>
                <p className="text-gray-600">Browse products in this category</p>
              </div>
            </div>
          </div>

          {productsData && productsData.data.length === 0 ? (
            <div className="glass-card rounded-2xl border border-white/40 p-12 text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                <Package className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No Products Found</h3>
              <p className="text-gray-600">There are no products available in this category yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {productsData?.data.map((product: ProductItem, index: number) => (
                <div
                  key={product.id}
                  className="group glass-card rounded-2xl border border-white/40 overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="relative h-48 overflow-hidden">
                    {product.images && product.images[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-500">
                        <ShoppingBag className="w-12 h-12 opacity-20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/10 transition-all duration-500" />
                  </div>
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-gray-900 line-clamp-1 group-hover:text-pink-600 transition-colors">
                        {product.name}
                      </h3>
                      <span className="bg-pink-100 text-pink-700 text-xs font-bold px-2 py-1 rounded-full">
                        ৳{product.price}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm line-clamp-2 mb-4 h-10">
                      {product.description || "No description available."}
                    </p>
                    {product.subcategoryIds?.length>0 && <div className="flex flex-wrap gap-1 mb-3">{sharedItems.filter(sub=>product.subcategoryIds?.includes(sub.id)).map(sub=><span key={sub.id} className="rounded-full bg-blue-50 px-2 py-1 text-xs text-blue-800">{sub.name}</span>)}</div>}
                    {isAdmin && <div className="flex gap-2">
                      <button
                        onClick={() =>
                          setEditProductItem({
                            id: product.id,
                            name: product.name,
                            price: product.price,
                            description: product.description,
                            images: product.images || [],
                            categoryId:product.categoryId, subcategoryIds:product.subcategoryIds??[],
                          })
                        }
                        className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium shadow-sm hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
                      >
                        <Edit className="w-4 h-4" /> Edit
                      </button>
                      <button
                        onClick={() => setDeleteProductItem({ id: product.id, name: product.name })}
                        className="flex-1 py-2 bg-red-100 text-red-600 rounded-xl font-medium shadow-sm hover:bg-red-200 transition-all flex items-center justify-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" /> Delete
                      </button>
                    </div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    // 2. SUB-CATEGORIES DRILL-DOWN VIEW (root with children clicked)
    if (selectedServiceId && viewingSubcatsOf) {
      const rootCat = (categoriesData?.items || []).find((c) => c.id === viewingSubcatsOf);
      const subCats = childrenByParent[viewingSubcatsOf] || [];
      const directProducts = directProductsData?.data || [];

      if (isLoadingCategories || isLoadingDirectProducts) return <Loading message="Loading sub-categories..." size="large" />;

      return (
        <div className="space-y-6 animate-fadeIn p-4 sm:p-6">
          {/* Header + back link */}
          <div className="flex flex-col gap-4">
            <button
              onClick={handleBackFromSubCategories}
              className="flex items-center gap-2 text-gray-500 hover:text-blue-600 transition-colors w-fit group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span>All categories</span>
            </button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                  {rootCat?.name} — Sub-categories
                </h1>
                <p className="text-gray-600">Select a sub-category to view its products</p>
              </div>
            </div>
          </div>

          {/* Sub-category cards */}
          {subCats.length === 0 ? (
            <div className="glass-card rounded-2xl border border-white/40 p-12 text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                <Layers className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No Sub-categories</h3>
              <p className="text-gray-600">This category has no sub-categories yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {subCats.map((sub, index) => (
                <div
                  key={sub.id}
                  className="group glass-card rounded-2xl border border-white/40 overflow-hidden cursor-pointer hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                  onClick={() => handleCategoryClick(sub.id, sub.serviceId)}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="relative h-40 overflow-hidden">
                    {sub.images && sub.images[0] ? (
                      <img
                        src={sub.images[0]}
                        alt={sub.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-violet-50 to-purple-50 flex items-center justify-center text-gray-500">
                        <Layers className="w-12 h-12 opacity-20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/10 transition-all duration-500" />
                  </div>
                  <div className="p-5 relative">
                    <div className="absolute -top-6 right-4 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg border border-gray-100 group-hover:scale-110 transition-transform">
                      <ArrowRight className="w-5 h-5 text-violet-600" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-0.5 group-hover:text-violet-600 transition-colors">
                      {sub.name}
                    </h3>
                    {/* Subtle parent label for orientation */}
                    <p className="text-xs text-gray-400 mb-3">in {rootCat?.name}</p>
                    {isAdmin && <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={(e) => { e.stopPropagation(); setEditCategoryItem({ id: sub.id, name: sub.name }); }}
                        className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium shadow-sm hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
                      >
                        <Edit className="w-4 h-4" /> Edit
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setDeleteCategoryItem({ id: sub.id, name: sub.name }); }}
                        className="flex-1 py-2 bg-red-100 text-red-600 rounded-xl font-medium shadow-sm hover:bg-red-200 transition-all flex items-center justify-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" /> Delete
                      </button>
                    </div>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Direct items section — products placed directly on the root category */}
          {directProducts.length > 0 && (
            <div className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <ShoppingBag className="w-5 h-5 text-pink-500" />
                <h2 className="text-lg font-semibold text-gray-800">Direct items</h2>
                <span className="text-xs text-gray-400 font-normal">(products placed directly under {rootCat?.name})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {directProducts.map((product, index) => (
                  <div
                    key={product.id}
                    className="group glass-card rounded-2xl border border-white/40 overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="relative h-48 overflow-hidden">
                      {product.images && product.images[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-500">
                          <ShoppingBag className="w-12 h-12 opacity-20" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/10 transition-all duration-500" />
                    </div>
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-bold text-gray-900 line-clamp-1 group-hover:text-pink-600 transition-colors">
                          {product.name}
                        </h3>
                        <span className="bg-pink-100 text-pink-700 text-xs font-bold px-2 py-1 rounded-full">
                          ৳{product.price}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm line-clamp-2 mb-4 h-10">
                        {product.description || "No description available."}
                      </p>
                      {isAdmin && <div className="flex gap-2">
                        <button
                          onClick={() =>
                            setEditProductItem({
                              id: product.id,
                              name: product.name,
                              price: product.price,
                              description: product.description,
                              images: product.images || [],
                              categoryId:product.categoryId, subcategoryIds:product.subcategoryIds??[],
                            })
                          }
                          className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium shadow-sm hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
                        >
                          <Edit className="w-4 h-4" /> Edit
                        </button>
                        <button
                          onClick={() => setDeleteProductItem({ id: product.id, name: product.name })}
                          className="flex-1 py-2 bg-red-100 text-red-600 rounded-xl font-medium shadow-sm hover:bg-red-200 transition-all flex items-center justify-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" /> Delete
                        </button>
                      </div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    // 3. CATEGORIES VIEW
    if (selectedServiceId) {
      if (isLoadingCategories) return <Loading message="Loading categories..." size="large" />;

      return (
        <div className="space-y-6 animate-fadeIn p-4 sm:p-6">
          <div className="flex flex-col gap-4">
            <button
              onClick={handleBackToServices}
              className="flex items-center gap-2 text-gray-500 hover:text-blue-600 transition-colors w-fit group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span>Back to Services</span>
            </button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center shadow-md">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold gradient-text bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                  Categories
                </h1>
                <p className="text-gray-600">Select a category to view products</p>
              </div>
            </div>
          </div>

          {currentService && !currentService.sharedMenu && isAdmin && <MenuSetup key={currentService.id} serviceId={currentService.id} name={currentService.name}/>}
          {currentService?.sharedMenu && <section className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="font-semibold text-gray-900 mb-3">Shared subcategories</h2>
            {!sharedItems.length && <p className="text-gray-500 text-sm">Create your first shared subcategory while adding a dish.</p>}
            <div className="flex flex-wrap gap-2">
              {sharedItems.map(item=><div key={item.id} className="rounded-xl bg-blue-50 px-3 py-2 flex items-center gap-2 text-sm">
                <button className="text-blue-900 font-medium" onClick={()=>handleCategoryClick(item.id,item.serviceId)}>{item.name} ({item.usageCount??0})</button>
                {isAdmin && <>
                  <button aria-label={'Rename '+item.name} onClick={()=>setEditCategoryItem(item)}><Edit size={15}/></button>
                  <button aria-label={'Delete '+item.name} onClick={()=>setDeleteCategoryItem(item)}><Trash2 className="text-red-600" size={15}/></button>
                </>}
              </div>)}
            </div>
          </section>}
          {rootCategories.length === 0 && !isLoadingCategories ? (
            <div className="glass-card rounded-2xl border border-white/40 p-12 text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                <Layers className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No Categories Found</h3>
              <p className="text-gray-600">This service doesn't have any categories yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {rootCategories.map((cat, index) => {
                const subCatCount = (childrenByParent[cat.id] || []).length;
                const hasChildren = subCatCount > 0;
                return (
                  <div
                    key={cat.id}
                    className="group glass-card rounded-2xl border border-white/40 overflow-hidden cursor-pointer hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                    onClick={() =>
                      hasChildren
                        ? handleViewSubCategories(cat.id)
                        : handleCategoryClick(cat.id, cat.serviceId)
                    }
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="relative h-40 overflow-hidden">
                      {cat.images && cat.images[0] ? (
                        <img
                          src={cat.images[0]}
                          alt={cat.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center text-gray-500">
                          <Layers className="w-12 h-12 opacity-20" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/10 transition-all duration-500" />
                      {/* Sub-category count badge */}
                      {hasChildren && (
                        <div className="absolute top-3 left-3 flex items-center gap-1 bg-violet-600/90 text-white text-xs font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm shadow">
                          <Layers className="w-3 h-3" />
                          {subCatCount} sub-{subCatCount === 1 ? "category" : "categories"}
                        </div>
                      )}
                    </div>
                    <div className="p-5 relative">
                      <div className="absolute -top-6 right-4 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg border border-gray-100 group-hover:scale-110 transition-transform">
                        <ArrowRight className="w-5 h-5 text-purple-600" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-purple-600 transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-sm text-gray-500 mb-4">
                        {hasChildren ? `${subCatCount} sub-${subCatCount === 1 ? 'category' : 'categories'}` : "Click to explore products"}
                      </p>
                      {isAdmin && <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => { e.stopPropagation(); setEditCategoryItem({ id: cat.id, name: cat.name }); }}
                          className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium shadow-sm hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
                        >
                          <Edit className="w-4 h-4" /> Edit
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); setDeleteCategoryItem({ id: cat.id, name: cat.name }); }}
                          className="flex-1 py-2 bg-red-100 text-red-600 rounded-xl font-medium shadow-sm hover:bg-red-200 transition-all flex items-center justify-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" /> Delete
                        </button>
                      </div>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    // 3. SERVICE TEMPLATES VIEW (Default)
    if (isLoading) return <Loading message="Loading services..." size="large" />;
    if (isError) return (
      <div className="p-6">
        <div className="glass-card rounded-2xl border border-red-200 p-6 bg-red-50 text-center">
          <h3 className="font-semibold text-red-800">Error Loading Services</h3>
          <p className="text-red-600 text-sm">Please try refreshing the page.</p>
        </div>
      </div>
    );

    return (
      <div className="space-y-6 animate-fadeIn p-4 sm:p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-md">
              <LayoutGrid className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold gradient-text bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                Service Templates
              </h1>
              <p className="text-gray-600">Choose a service to manage</p>
            </div>
          </div>
          <div className="w-full md:w-auto">
            <ServiceFilter onSearch={setSearch} onSortChange={setSortOrder} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.data.map((template, index) => (
            <div
              key={template.id}
              className="group glass-card rounded-2xl border border-white/40 overflow-hidden cursor-pointer hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
              onClick={() => handleServiceClick(template.id)}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="relative h-48 overflow-hidden">
                {template.image ? (
                  <img
                    src={template.image}
                    alt={template.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center text-gray-500">
                    <LayoutGrid className="w-16 h-16 opacity-20" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/30 group-hover:from-black/70 group-hover:via-black/20 group-hover:to-transparent transition-all duration-500" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h2 className="text-2xl font-bold text-white mb-1 group-hover:text-cyan-200 transition-colors">
                    {template.name}
                  </h2>
                  <div className="w-12 h-1 bg-cyan-500 rounded-full mb-2 group-hover:w-20 transition-all"></div>
                  <p className="text-gray-200 text-sm line-clamp-2">{template.description}</p>
                </div>
              </div>
              <div className="p-4 bg-white/50 backdrop-blur-sm border-t border-white/20">
                {isAdmin ? (
                  <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditServiceItem({
                          id: template.id,
                          name: template.name,
                          description: template.description,
                          link: template.link || '',
                          image: template.image || undefined,
                        });
                      }}
                      className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium shadow-sm hover:bg-gray-200 transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      <Edit className="w-4 h-4" /> Edit
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteServiceItem({ id: template.id, name: template.name });
                      }}
                      className="flex-1 py-2 bg-red-100 text-red-600 rounded-xl font-medium shadow-sm hover:bg-red-200 transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      <Trash2 className="w-4 h-4" /> Delete
                    </button>
                  </div>
                ) : (
                  <div className="flex justify-between items-center group-hover:translate-x-1 transition-transform duration-300">
                    <span className="text-blue-600 font-semibold text-sm">Browse Categories</span>
                    <ArrowRight className="w-4 h-4 text-blue-600" />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      {renderContent()}
      {renderModals()}
    </>
  );
};

export default ServiceListPage;
