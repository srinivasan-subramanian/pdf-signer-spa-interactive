/**
 * Constants for file and input validation
 */

/** Maximum PDF file size in bytes (50MB) */
export const MAX_PDF_SIZE = 50 * 1024 * 1024;

/** Maximum image file size in bytes (5MB) */
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

/** Maximum number of signature placements allowed */
export const MAX_PLACEMENTS = 50;

/** Maximum length for typed signature text */
export const MAX_SIGNATURE_TEXT_LENGTH = 50;

/** Allowed MIME types for PDF files */
export const ALLOWED_PDF_TYPES = ['application/pdf'] as const;

/** Allowed MIME types for image uploads */
export const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'] as const;

/** PDF magic number (file header) for validation */
export const PDF_MAGIC_NUMBER = '%PDF';

/** Regex pattern for data URL validation */
export const DATA_URL_PATTERN = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;

/** Regex pattern for safe filename characters */
export const SAFE_FILENAME_PATTERN = /[^a-zA-Z0-9._-]/g;

/** Characters allowed in typed signatures */
export const ALLOWED_TEXT_CHARS = /[^a-zA-Z0-9\s.,'-]/g;
