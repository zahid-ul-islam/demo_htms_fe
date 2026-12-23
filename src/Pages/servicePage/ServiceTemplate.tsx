import React, { useState, useMemo, useEffect } from "react";
import { useGetServiceTemplateList } from "../../hooks/useGetServiceTemplate";
import { useGetHotels } from "../../hooks/useGetHotels";
import { useAssignServiceTemplate } from "../../hooks/useAssignServiceTemplate";
import { useUpdateService, UpdateServiceInput } from "../../hooks/useUpdateService";
import { useDeleteService } from "../../hooks/useDeleteService";
import ConfirmDeleteModal from "../../components/common/ConfirmDeleteModal";
import EditServiceModal from "../../components/services-component/EditServiceModal";
import {
  Search,
  X,
  Building2,
  ExternalLink,
  Image as ImageIcon,
  LayoutTemplate,
  CheckCircle2,
  Edit,
  Trash2,
} from "lucide-react";
import { toast } from "react-toastify";
import { extractApiErrorMessage } from "../../utils/apiError";
import api from "../../config/api";
import Loading from "../../components/common/Loading";

interface ServiceTemplate {
  id: string;
  name: string;
  description: string;
  link: string;
  image: string;
}

const ServiceTemplate: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] =
    useState<ServiceTemplate | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedHotelId, setSelectedHotelId] = useState("");
  const [assignedTemplateIds, setAssignedTemplateIds] = useState<string[]>([]);
  const [isLoadingAssigned, setIsLoadingAssigned] = useState(false);

  // Edit/Delete state
  const [editTemplate, setEditTemplate] = useState<ServiceTemplate | null>(null);
  const [deleteTemplate, setDeleteTemplate] = useState<{ id: string; name: string } | null>(null);

  // Fetch service templates
  const { data: templatesData, isLoading: isLoadingTemplates } =
    useGetServiceTemplateList({
      limit: 100,
      page: 1,
      sortOrder: "asc",
    });

  // Fetch all hotels for the search dropdown
  const { data: hotelsData, isLoading: isLoadingHotels } = useGetHotels({
    limit: 99999,
    page: 1,
  });

  // Mutations
  const { mutateAsync: assignTemplate, isPending: isAssigning } =
    useAssignServiceTemplate();
  const { mutate: updateTemplate, isPending: isUpdatingTemplate } = useUpdateService();
  const { mutate: deleteTemplateService, isPending: isDeletingTemplate } = useDeleteService();

  // Filter hotels based on search term
  const filteredHotels = useMemo(() => {
    if (!hotelsData?.hotels) return [];

    return hotelsData.hotels.filter(
      (hotel) =>
        hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hotel.address.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [hotelsData?.hotels, searchTerm]);

  const handleCardClick = (template: ServiceTemplate) => {
    setSelectedTemplate(template);
    setIsModalOpen(true);
    setSearchTerm("");
    setSelectedHotelId("");
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTemplate(null);
    setSearchTerm("");
    setSelectedHotelId("");
    setAssignedTemplateIds([]);
  };

  const handleHotelSelect = (hotelId: string) => {
    setSelectedHotelId(hotelId);
    const selectedHotel = hotelsData?.hotels.find((h) => h.id === hotelId);
    if (selectedHotel) {
      setSearchTerm(selectedHotel.name);
    }
  };

  // Fetch already assigned templates for the selected hotel
  useEffect(() => {
    let active = true;
    const fetchAssigned = async () => {
      if (!selectedHotelId) {
        setAssignedTemplateIds([]);
        return;
      }
      setIsLoadingAssigned(true);
      try {
        const res = await api.get(
          `/dynamic-services/hotel/${selectedHotelId}`,
          { params: { limit: 1000, page: 1 } }
        );
        const list = Array.isArray(res?.data?.data)
          ? res.data.data
          : Array.isArray(res?.data)
          ? res.data
          : [];
        const ids = Array.from(
          new Set(
            list
              .map(
                (t: {
                  id?: string;
                  serviceTemplateId?: string;
                  templateId?: string;
                }) => t?.serviceTemplateId || t?.templateId || t?.id
              )
              .filter(Boolean)
          )
        );
        if (active) setAssignedTemplateIds(ids as string[]);
      } catch {
        if (active) setAssignedTemplateIds([]);
      } finally {
        if (active) setIsLoadingAssigned(false);
      }
    };
    fetchAssigned();
    return () => {
      active = false;
    };
  }, [selectedHotelId]);

  const handleAssignTemplate = async () => {
    if (!selectedTemplate || !selectedHotelId) {
      toast.error("Please select a hotel");
      return;
    }

    if (assignedTemplateIds.includes(selectedTemplate.id)) {
      toast.error("This template is already assigned to the selected hotel");
      return;
    }

    try {
      // Double check check...
      const res = await api.get(`/dynamic-services/hotel/${selectedHotelId}`, {
        params: { limit: 1000, page: 1 },
      });
      const list = Array.isArray(res?.data?.data)
        ? res.data.data
        : Array.isArray(res?.data)
        ? res.data
        : [];
      const currentIds = Array.from(
        new Set(
          list
            .map(
              (t: {
                id?: string;
                serviceTemplateId?: string;
                templateId?: string;
              }) => t?.serviceTemplateId || t?.templateId || t?.id
            )
            .filter(Boolean)
        )
      );
      if (currentIds.includes(selectedTemplate.id)) {
        toast.error("This template is already assigned to the selected hotel");
        return;
      }
    } catch {
      toast.error("Could not verify current assignments. Please try again.");
      return;
    }

    try {
      await assignTemplate({
        hotelId: selectedHotelId,
        serviceTemplateId: selectedTemplate.id,
      });

      toast.success("Service template assigned successfully!");
      handleCloseModal();
    } catch (error) {
      console.error("Error assigning template:", error);
      toast.error("Failed to assign service template");
    }
  };

  const handleUpdateTemplate = (payload: UpdateServiceInput) => {
    if (!editTemplate) return;
    updateTemplate(
      { id: editTemplate.id, kind: 'template', payload },
      {
        onSuccess: () => {
          toast.success("Template updated successfully");
          setEditTemplate(null);
        },
        onError: (err) => toast.error(extractApiErrorMessage(err)),
      }
    );
  };

  const handleDeleteTemplate = () => {
    if (!deleteTemplate) return;
    deleteTemplateService(
      { id: deleteTemplate.id, kind: 'template' },
      {
        onSuccess: () => {
          toast.success("Template deleted successfully");
          setDeleteTemplate(null);
        },
        onError: (err) => toast.error(extractApiErrorMessage(err)),
      }
    );
  };

  if (isLoadingTemplates) {
    return <Loading message="Loading templates..." size="large" />;
  }

  return (
    <div className="space-y-6 animate-fadeIn p-4 sm:p-6">
      {/* Header */}
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shadow-md">
          <LayoutTemplate className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold gradient-text bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            Service Template Assignment
          </h1>
          <p className="text-gray-600">
            Select a template to assign it to a hotel
          </p>
        </div>
      </div>

      {/* Service Template Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {templatesData?.data?.map((template, index) => (
          <div
            key={template.id}
            onClick={() => handleCardClick(template)}
            className="group glass-card rounded-2xl border border-white/40 overflow-hidden cursor-pointer hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {/* Template Image */}
            <div className="h-48 relative overflow-hidden">
              {template.image ? (
                <img
                  src={template.image}
                  alt={template.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-indigo-50 to-violet-50 flex items-center justify-center">
                  <ImageIcon className="w-16 h-16 text-indigo-200" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

              {/* Overlay Content */}
              <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-2 group-hover:translate-y-0 transition-transform">
                <div className="flex items-center gap-2 text-white/90 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity delay-100">
                  <ExternalLink className="w-4 h-4" />
                  Tap to Assign
                </div>
              </div>
            </div>

            {/* Template Content */}
            <div className="p-5">
              <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                {template.name}
              </h3>
              <p className="text-gray-600 text-sm line-clamp-2 h-10 mb-3">
                {template.description || "No description available"}
              </p>

              {/* Edit / Delete buttons — stop propagation so card click doesn't fire */}
              <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditTemplate(template);
                  }}
                  className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium shadow-sm hover:bg-gray-200 transition-all flex items-center justify-center gap-2 text-sm"
                >
                  <Edit className="w-4 h-4" /> Edit
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteTemplate({ id: template.id, name: template.name });
                  }}
                  className="flex-1 py-2 bg-red-100 text-red-600 rounded-xl font-medium shadow-sm hover:bg-red-200 transition-all flex items-center justify-center gap-2 text-sm"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {templatesData?.data?.length === 0 && (
        <div className="glass-card rounded-2xl border border-white/40 p-12 text-center max-w-lg mx-auto">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            <LayoutTemplate className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            No Service Templates
          </h3>
          <p className="text-gray-600">
            There are no templates available to assign.
          </p>
        </div>
      )}

      {/* Assignment Modal */}
      {isModalOpen && selectedTemplate && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="glass-card rounded-2xl border border-white/40 shadow-2xl w-full max-w-md overflow-hidden animate-scaleIn">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-6 relative">
              <button
                onClick={handleCloseModal}
                className="absolute right-4 top-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-2xl font-bold text-white">Assign Template</h2>
              <p className="text-indigo-100 text-sm mt-1">
                Assign per-configured service to a hotel
              </p>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              {/* Selected Template Info */}
              <div className="mb-6 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">
                  Selected Template
                </div>
                <div className="text-indigo-900 font-bold text-lg">
                  {selectedTemplate.name}
                </div>
              </div>

              {/* Hotel Search */}
              <div className="mb-6 relative">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Select Hotel
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search hotel name..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  />
                </div>

                {/* Hotel Dropdown */}
                {searchTerm && !selectedHotelId && (
                  <div className="absolute left-0 right-0 mt-2 max-h-60 overflow-y-auto border border-gray-100 rounded-xl bg-white shadow-xl z-20 custom-scrollbar">
                    {isLoadingHotels ? (
                      <div className="p-4 text-center text-gray-500">
                        Loading...
                      </div>
                    ) : filteredHotels.length > 0 ? (
                      filteredHotels.map((hotel) => (
                        <button
                          key={hotel.id}
                          onClick={() => handleHotelSelect(hotel.id)}
                          className="w-full text-left p-3 hover:bg-indigo-50 border-b border-gray-50 last:border-b-0 transition-colors flex items-center gap-3"
                        >
                          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                            <Building2 className="w-4 h-4 text-indigo-600" />
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">
                              {hotel.name}
                            </div>
                            <div className="text-xs text-gray-500 truncate">
                              {hotel.address}
                            </div>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="p-4 text-center text-gray-500">
                        No hotels found
                      </div>
                    )}
                  </div>
                )}

                {/* Selected Hotel Display */}
                {selectedHotelId && (
                  <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center justify-between animate-fadeIn">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      </div>
                      <span className="text-green-800 font-semibold">
                        {
                          hotelsData?.hotels.find(
                            (h) => h.id === selectedHotelId
                          )?.name
                        }
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedHotelId("");
                        setSearchTerm("");
                      }}
                      className="p-1 hover:bg-green-100 rounded-full text-green-600 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 mt-8">
                <button
                  onClick={handleCloseModal}
                  className="px-4 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAssignTemplate}
                  disabled={
                    !selectedHotelId ||
                    isAssigning ||
                    isLoadingAssigned ||
                    (selectedTemplate &&
                    assignedTemplateIds.includes(selectedTemplate.id)
                      ? true
                      : false)
                  }
                  className="px-4 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 transition-all"
                >
                  {isAssigning
                    ? "Assigning..."
                    : selectedTemplate &&
                      assignedTemplateIds.includes(selectedTemplate.id)
                    ? "Already Assigned"
                    : "Confirm Assignment"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Template Modal */}
      {editTemplate && (
        <EditServiceModal
          isOpen={!!editTemplate}
          onClose={() => setEditTemplate(null)}
          onSave={handleUpdateTemplate}
          isSaving={isUpdatingTemplate}
          initialValues={{
            name: editTemplate.name,
            description: editTemplate.description,
            link: editTemplate.link || '',
            image: editTemplate.image || undefined,
          }}
          title="Edit Service Template"
        />
      )}

      {/* Delete Template Confirm */}
      <ConfirmDeleteModal
        isOpen={!!deleteTemplate}
        onClose={() => setDeleteTemplate(null)}
        onConfirm={handleDeleteTemplate}
        title="Delete Service Template"
        message={
          <>
            Are you sure you want to delete <strong>"{deleteTemplate?.name}"</strong>?
            This action cannot be undone. If this template is currently assigned to
    hotels, it cannot be deleted — remove its assignments first.
          </>
        }
        isDeleting={isDeletingTemplate}
      />
    </div>
  );
};

export default ServiceTemplate;
