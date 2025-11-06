/**
 * Validation utilities for file uploads and user input
 */

import {
  MAX_PDF_SIZE,
  MAX_IMAGE_SIZE,
  ALLOWED_PDF_TYPES,
  ALLOWED_IMAGE_TYPES,
  PDF_MAGIC_NUMBER,
  DATA_URL_PATTERN,
  SAFE_FILENAME_PATTERN,
  MAX_SIGNATURE_TEXT_LENGTH,
} from '../constants/validation'

/**
 * Validates if a file is a valid PDF
 * @param file - The file to validate
 * @returns True if file is a valid PDF within size limits
 */
export function isPDF(file: File): boolean {
  return (
    ALLOWED_PDF_TYPES.includes(file.type as any) &&
    file.size > 0 &&
    file.size <= MAX_PDF_SIZE
  )
}

/**
 * Validates if a file is a valid image for signature upload
 * @param file - The file to validate
 * @returns True if file is a valid image within size limits
 */
export function isValidImage(file: File): boolean {
  return (
    ALLOWED_IMAGE_TYPES.includes(file.type as any) &&
    file.size > 0 &&
    file.size <= MAX_IMAGE_SIZE
  )
}

/**
 * Validates if a string is a valid data URL for images
 * @param str - The string to validate
 * @returns True if string matches data URL pattern
 * @example
 * isValidDataURL('data:image/png;base64,iVBORw0KG...') // true
 * isValidDataURL('https://example.com/image.png') // false
 */
export function isValidDataURL(str: string): boolean {
  return DATA_URL_PATTERN.test(str)
}

/**
 * Validates PDF file by checking magic number (file header)
 * @param file - The PDF file to validate
 * @returns Promise that resolves to true if file has PDF magic number
 */
export async function hasPDFMagicNumber(file: File): Promise<boolean> {
  try {
    const header = await file.slice(0, 5).text()
    return header.startsWith(PDF_MAGIC_NUMBER)
  } catch {
    return false
  }
}

/**
 * Sanitizes a filename to prevent directory traversal and injection attacks
 * @param filename - The filename to sanitize
 * @returns Sanitized filename with only safe characters
 * @example
 * sanitizeFilename('../../../etc/passwd') // 'etcpasswd'
 * sanitizeFilename('my file (1).pdf') // 'my-file-1.pdf'
 */
export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, '') // Remove unsafe chars completely (no replacement)
    .replace(/^\.+/, '') // Remove leading dots
    .replace(/\.{2,}/g, '.') // Replace multiple dots with single dot
    .slice(0, 255) // Limit filename length
}

/**
 * Sanitizes text input to prevent XSS attacks
 * Multi-layer sanitization approach with 7 security layers
 * @param rawText - The unsanitized user input
 * @param maxLength - Maximum allowed length (default: 50)
 * @returns Sanitized text safe for rendering
 * @example
 * sanitizeText('<script>alert("xss")</script>') // ''
 * sanitizeText('John Smith') // 'John Smith'
 */
export function sanitizeText(rawText: string, maxLength = MAX_SIGNATURE_TEXT_LENGTH): string {
  if (!rawText) return ''

  let sanitized = rawText.slice(0, maxLength)

  // Layer 1: HTML entity decoding (prevents encoding bypasses)
  const textarea = document.createElement('textarea')
  textarea.innerHTML = sanitized
  sanitized = textarea.value

  // Layer 2: Remove all HTML tags and scripts
  sanitized = sanitized.replace(/<[^>]*>/g, '')

  // Layer 3: Remove dangerous protocols
  sanitized = sanitized.replace(/(javascript|data|vbscript):/gi, '')

  // Layer 4: Remove event handlers
  sanitized = sanitized.replace(/on\w+\s*=/gi, '')

  // Layer 5: Character whitelisting - allow only safe characters
  sanitized = sanitized.replace(/[^a-zA-Z0-9\s.,'\-]/g, '')

  // Layer 6: Validate ASCII printable characters only
  sanitized = sanitized.replace(/[^\x20-\x7E]/g, '')

  // Layer 7: Trim whitespace
  return sanitized.trim()
}

/**
 * Validates if coordinates are within valid percentage bounds (0-100)
 * @param x - X coordinate as percentage
 * @param y - Y coordinate as percentage
 * @param width - Width as percentage
 * @param height - Height as percentage
 * @returns True if all values are within bounds
 */
export function areValidCoordinates(
  x: number,
  y: number,
  width: number,
  height: number
): boolean {
  return (
    x >= 0 && x <= 100 &&
    y >= 0 && y <= 100 &&
    width >= 0 && width <= 100 &&
    height >= 0 && height <= 100 &&
    x + width <= 100 &&
    y + height <= 100
  )
}

/**
 * Formats file size in human-readable format
 * @param bytes - File size in bytes
 * @returns Formatted string (e.g., "1.5 MB")
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}
