// src/config/uploadLimits.ts
// Must match backend BODY_LIMIT_MB environment variable (currently 15 MB).
// Update both here and on the backend when the limit changes.
export const MAX_TOTAL_IMAGE_PAYLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

// Maximum number of images allowed per item (product / category / service)
export const MAX_IMAGES_PER_ITEM = 5;
