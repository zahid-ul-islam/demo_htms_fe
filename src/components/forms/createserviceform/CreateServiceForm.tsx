import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  serviceSchema,
  ServiceSchema,
} from "../../../validation/serviceValidation";
import { Server as Service, Link, FileText, Upload } from "lucide-react";

interface CreateServiceFormProps {
  onSubmit: (data: ServiceSchema) => void | Promise<void>;
}

const CreateServiceForm: React.FC<CreateServiceFormProps> = ({ onSubmit }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ServiceSchema>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      image: null,
    },
  });

  const watchedImage = watch("image");

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {/* Service Name */}
          <div>
            <label htmlFor="name" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
              <Service className="w-4 h-4 text-gray-400" />
              Service Name
            </label>
            <input
              id="name"
              type="text"
              {...register("name")}
              className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors text-gray-900 placeholder-gray-400"
              placeholder="e.g., Room Service, Spa"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>

          {/* Service Link */}
          <div>
            <label htmlFor="link" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
              <Link className="w-4 h-4 text-gray-400" />
              Service Link
            </label>
            <input
              id="link"
              type="text"
              {...register("link")}
              className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors text-gray-900 placeholder-gray-400"
              placeholder="https://example.com/service"
            />
            {errors.link && (
              <p className="mt-1 text-xs text-red-500">{errors.link.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
              <FileText className="w-4 h-4 text-gray-400" />
              Description
            </label>
            <textarea
              id="description"
              {...register("description")}
              rows={3}
              className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors text-gray-900 placeholder-gray-400 resize-none"
              placeholder="Describe the service..."
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>
            )}
          </div>

          {/* Image Upload */}
          <div>
            <label htmlFor="image" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
              <Upload className="w-4 h-4 text-gray-400" />
              Service Image
            </label>
            <div className="relative border border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-colors cursor-pointer">
              <input
                id="image"
                type="file"
                {...register("image")}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                accept="image/*"
              />
              <Upload className="w-6 h-6 text-gray-400 mx-auto mb-1.5" />
              <p className="text-sm font-medium text-gray-700">
                {watchedImage && watchedImage[0]
                  ? "Image selected"
                  : "Click to upload"}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">PNG, JPG, GIF up to 10MB</p>
            </div>
            {errors.image && (
              <p className="mt-1 text-xs text-red-500">{errors.image.message as string}</p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Create Service
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateServiceForm;
