// src/components/services-component/EditServiceModal.tsx
import React, { useRef, useState, useEffect } from 'react';
import { X, Upload, ImageIcon } from 'lucide-react';
import { UpdateServiceInput } from '../../hooks/useUpdateService';

interface EditServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: UpdateServiceInput) => void;
  isSaving: boolean;
  initialValues: {
    name: string;
    description: string;
    link: string;
    image?: string;
  };
  title?: string;
}

const EditServiceModal: React.FC<EditServiceModalProps> = ({
  isOpen,
  onClose,
  onSave,
  isSaving,
  initialValues,
  title = 'Edit Service',
}) => {
  const [name, setName] = useState(initialValues.name);
  const [description, setDescription] = useState(initialValues.description);
  const [link, setLink] = useState(initialValues.link || '');
  const [previewImage, setPreviewImage] = useState<string | undefined>(
    initialValues.image
  );
  const [newImageDataUrl, setNewImageDataUrl] = useState<string | undefined>(
    undefined
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset form whenever the modal opens with new initial values
  useEffect(() => {
    if (isOpen) {
      setName(initialValues.name);
      setDescription(initialValues.description);
      setLink(initialValues.link || '');
      setPreviewImage(initialValues.image);
      setNewImageDataUrl(undefined);
    }
  }, [isOpen, initialValues.name, initialValues.description, initialValues.link, initialValues.image]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setNewImageDataUrl(dataUrl);
      setPreviewImage(dataUrl);
    };
    reader.readAsDataURL(file);
    // Reset file input so the same file can be re-selected
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: UpdateServiceInput = {
      name: name.trim(),
      description: description.trim(),
      link: link.trim() || undefined,
    };
    // Only include image if a new one was selected; omitting keeps the existing image on backend
    if (newImageDataUrl) {
      payload.image = newImageDataUrl;
    }
    onSave(payload);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-scaleIn">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              required
              disabled={isSaving}
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
              rows={3}
              disabled={isSaving}
            />
          </div>

          {/* Link */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Link (URL)
            </label>
            <input
              type="text"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://..."
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              disabled={isSaving}
            />
          </div>

          {/* Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Image (optional — leave blank to keep existing)
            </label>

            {/* Current / Preview */}
            {previewImage && (
              <div className="relative mb-3 w-full h-36 rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                <img
                  src={previewImage}
                  alt="Service preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 flex items-end p-2">
                  <span className="text-xs bg-black/50 text-white px-2 py-0.5 rounded-full">
                    {newImageDataUrl ? 'New image selected' : 'Current image'}
                  </span>
                </div>
              </div>
            )}

            {/* Upload trigger */}
            <div
              className="relative border border-dashed border-gray-300 rounded-xl p-4 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                disabled={isSaving}
              />
              {previewImage ? (
                <div className="flex items-center justify-center gap-2 text-sm text-blue-600">
                  <Upload className="w-4 h-4" />
                  Change image
                </div>
              ) : (
                <>
                  <ImageIcon className="w-6 h-6 text-gray-400 mx-auto mb-1" />
                  <p className="text-sm text-gray-600">Click to upload image</p>
                  <p className="text-xs text-gray-400 mt-0.5">PNG, JPG, GIF</p>
                </>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || !name.trim()}
              className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors font-medium flex items-center justify-center gap-2"
            >
              {isSaving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditServiceModal;
