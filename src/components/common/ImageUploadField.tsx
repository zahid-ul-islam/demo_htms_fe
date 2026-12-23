// src/components/common/ImageUploadField.tsx
import React, { useRef } from 'react';
import { Upload, X } from 'lucide-react';
import { MAX_IMAGES_PER_ITEM, MAX_TOTAL_IMAGE_PAYLOAD_BYTES } from '../../config/uploadLimits';

interface ImageUploadFieldProps {
  /** Current list of base64 data URLs */
  images: string[];
  /** Called with the updated list after add or remove */
  onChange: (images: string[]) => void;
  /** Inline validation error to display (controlled externally so the parent form can gate submit) */
  error?: string | null;
  /** Label shown above the field */
  label?: string;
  /** Accent colour class for focus ring / hover. e.g. 'blue', 'pink'. Defaults to 'blue' */
  accent?: 'blue' | 'pink' | 'purple';
  disabled?: boolean;
}

const ACCENT_CLASSES = {
  blue: 'hover:border-blue-400 hover:bg-blue-50/40',
  pink: 'hover:border-pink-400 hover:bg-pink-50/40',
  purple: 'hover:border-purple-400 hover:bg-purple-50/40',
};

/**
 * Reusable image upload field.
 *
 * - Shows thumbnail previews of all selected images with a per-image ✕ remove button.
 * - Appends newly selected files to the existing list (does not replace).
 * - Validates against MAX_IMAGES_PER_ITEM and MAX_TOTAL_IMAGE_PAYLOAD_BYTES.
 * - Reports errors to the parent via the `error` prop (validation messages are returned
 *   by calling onChange with an empty array when the limit is exceeded — callers should
 *   mirror the validation in their submit handler for defence in depth).
 */
const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  images,
  onChange,
  error,
  label = 'Images (Optional)',
  accent = 'blue',
  disabled = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const incomingFiles = Array.from(files);

    // Check images per item limit
    if (images.length + incomingFiles.length > MAX_IMAGES_PER_ITEM) {
      alert(`You can upload at most ${MAX_IMAGES_PER_ITEM} images per item.`);
      e.target.value = '';
      return;
    }

    const readers: Promise<string>[] = incomingFiles.map(
      (file) =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = (err) => reject(err);
          reader.readAsDataURL(file);
        })
    );

    Promise.all(readers)
      .then((newDataUrls) => {
        const combined = [...images, ...newDataUrls];
        // Payload size check
        const totalBytes = combined.reduce((sum, img) => sum + img.length, 0);
        if (totalBytes > MAX_TOTAL_IMAGE_PAYLOAD_BYTES) {
          alert('Images are too large. Please use smaller images (total under 15 MB after compression).');
          return;
        }
        onChange(combined);
      })
      .catch(() => alert('Failed to read one or more images.'));

    // Reset so same file can be re-selected
    e.target.value = '';
  };

  const handleRemove = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div>
      <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
        <Upload className="w-4 h-4 text-gray-400" />
        {label}
      </label>

      {/* Thumbnails grid */}
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {images.map((img, idx) => (
            <div key={idx} className="relative group">
              <img
                src={img}
                alt={`Selected image ${idx + 1}`}
                className="h-20 w-20 object-cover rounded-lg border border-gray-200 shadow-sm"
              />
              {!disabled && (
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow"
                  title="Remove image"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Upload dropzone */}
      {images.length < MAX_IMAGES_PER_ITEM && (
        <div
          className={`relative border border-dashed border-gray-300 rounded-lg p-4 text-center transition-colors cursor-pointer ${
            disabled ? 'opacity-50 cursor-not-allowed' : ACCENT_CLASSES[accent]
          }`}
          onClick={() => !disabled && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={handleFilesSelected}
            disabled={disabled}
            className="hidden"
          />
          <Upload className="w-6 h-6 text-gray-400 mx-auto mb-1.5" />
          <p className="text-sm font-medium text-gray-700">
            {images.length > 0
              ? `Add more images (${images.length}/${MAX_IMAGES_PER_ITEM})`
              : 'Click to upload images'}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            PNG, JPG, GIF · max {MAX_IMAGES_PER_ITEM} images · total under 15 MB
          </p>
        </div>
      )}

      {/* Max images reached notice */}
      {images.length >= MAX_IMAGES_PER_ITEM && (
        <p className="text-xs text-amber-600 mt-1">
          Maximum {MAX_IMAGES_PER_ITEM} images reached. Remove one to add another.
        </p>
      )}

      {/* External validation error */}
      {error && (
        <p className="text-xs text-red-500 mt-1">{error}</p>
      )}
    </div>
  );
};

export default ImageUploadField;
