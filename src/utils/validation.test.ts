/**
 * Unit tests for validation utilities
 */

import { describe, it, expect } from 'vitest'
import {
  isPDF,
  isValidImage,
  isValidDataURL,
  sanitizeFilename,
  sanitizeText,
  areValidCoordinates,
  formatFileSize,
} from './validation'

describe('isPDF', () => {
  it('should return true for valid PDF files', () => {
    const file = new File(['%PDF-1.4'], 'test.pdf', { type: 'application/pdf' })
    expect(isPDF(file)).toBe(true)
  })

  it('should return false for files exceeding size limit', () => {
    const largeFile = new File([new ArrayBuffer(51 * 1024 * 1024)], 'large.pdf', {
      type: 'application/pdf',
    })
    expect(isPDF(largeFile)).toBe(false)
  })

  it('should return false for non-PDF MIME types', () => {
    const file = new File(['content'], 'test.txt', { type: 'text/plain' })
    expect(isPDF(file)).toBe(false)
  })

  it('should return false for empty files', () => {
    const file = new File([], 'empty.pdf', { type: 'application/pdf' })
    expect(isPDF(file)).toBe(false)
  })
})

describe('isValidImage', () => {
  it('should return true for valid PNG files', () => {
    const file = new File(['image data'], 'test.png', { type: 'image/png' })
    expect(isValidImage(file)).toBe(true)
  })

  it('should return true for valid JPEG files', () => {
    const file = new File(['image data'], 'test.jpg', { type: 'image/jpeg' })
    expect(isValidImage(file)).toBe(true)
  })

  it('should return true for valid WebP files', () => {
    const file = new File(['image data'], 'test.webp', { type: 'image/webp' })
    expect(isValidImage(file)).toBe(true)
  })

  it('should return false for files exceeding size limit', () => {
    const largeFile = new File([new ArrayBuffer(6 * 1024 * 1024)], 'large.png', {
      type: 'image/png',
    })
    expect(isValidImage(largeFile)).toBe(false)
  })

  it('should return false for invalid image types', () => {
    const file = new File(['data'], 'test.gif', { type: 'image/gif' })
    expect(isValidImage(file)).toBe(false)
  })
})

describe('isValidDataURL', () => {
  it('should return true for valid PNG data URLs', () => {
    const dataURL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA'
    expect(isValidDataURL(dataURL)).toBe(true)
  })

  it('should return true for valid JPEG data URLs', () => {
    const dataURL = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAA'
    expect(isValidDataURL(dataURL)).toBe(true)
  })

  it('should return false for invalid protocols', () => {
    expect(isValidDataURL('http://example.com/image.png')).toBe(false)
    expect(isValidDataURL('javascript:alert(1)')).toBe(false)
  })

  it('should return false for malformed data URLs', () => {
    expect(isValidDataURL('data:image/png;base64')).toBe(false)
    expect(isValidDataURL('data:text/html;base64,PHNjcmlwdD4=')).toBe(false)
  })
})

describe('sanitizeFilename', () => {
  it('should preserve valid filenames', () => {
    expect(sanitizeFilename('document.pdf')).toBe('document.pdf')
    expect(sanitizeFilename('my-file_123.pdf')).toBe('my-file_123.pdf')
  })

  it('should prevent directory traversal attacks', () => {
    expect(sanitizeFilename('../../../etc/passwd')).toBe('etcpasswd')
    expect(sanitizeFilename('../../sensitive.pdf')).toBe('sensitive.pdf')
  })

  it('should remove unsafe characters', () => {
    expect(sanitizeFilename('my file (1).pdf')).toBe('myfile1.pdf')
    expect(sanitizeFilename('test<>:"/\\|?*.pdf')).toBe('test.pdf')
  })

  it('should remove leading dots', () => {
    expect(sanitizeFilename('...hidden.pdf')).toBe('hidden.pdf')
    expect(sanitizeFilename('.htaccess')).toBe('htaccess')
  })

  it('should limit filename length', () => {
    const longName = 'a'.repeat(300) + '.pdf'
    expect(sanitizeFilename(longName).length).toBeLessThanOrEqual(255)
  })
})

describe('sanitizeText', () => {
  it('should preserve safe text', () => {
    expect(sanitizeText('John Smith')).toBe('John Smith')
    expect(sanitizeText("O'Brien")).toBe("O'Brien")
    expect(sanitizeText('Test 123')).toBe('Test 123')
  })

  it('should remove script tags and unsafe characters', () => {
    expect(sanitizeText('<script>alert("xss")</script>')).toBe('alertxss')
    expect(sanitizeText('<script>alert("xss")</script>Safe')).toBe('alertxssSafe')
  })

  it('should remove dangerous protocols', () => {
    expect(sanitizeText('javascript:alert(1)')).toBe('alert1')
    expect(sanitizeText('data:text/html,<script>')).toBe('texthtml,')
    expect(sanitizeText('vbscript:msgbox(1)')).toBe('msgbox1')
  })

  it('should remove event handlers', () => {
    expect(sanitizeText('onclick=alert(1)')).toBe('alert1')
    expect(sanitizeText('onload=malicious()')).toBe('malicious')
  })

  it('should remove HTML entities after decoding', () => {
    expect(sanitizeText('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;')).toBe('alertxssscriptgt')
  })

  it('should remove non-ASCII characters', () => {
    expect(sanitizeText('Hello 世界')).toBe('Hello')
    expect(sanitizeText('Test™®©')).toBe('Test')
  })

  it('should enforce maximum length', () => {
    const longText = 'a'.repeat(100)
    expect(sanitizeText(longText).length).toBeLessThanOrEqual(50)
    expect(sanitizeText(longText, 10).length).toBeLessThanOrEqual(10)
  })

  it('should handle all XSS attack vectors', () => {
    const xssVectors = [
      '<img src="x" onerror="alert(1)">',
      '"><script>alert(1)</script>',
      "';alert('xss');//",
      '<iframe src="javascript:alert(1)"></iframe>',
      '<svg onload="alert(1)">',
    ]

    xssVectors.forEach((vector) => {
      const result = sanitizeText(vector)
      expect(result).not.toContain('<')
      expect(result).not.toContain('>')
      expect(result).not.toContain('javascript')
      expect(result).not.toContain('on')
    })
  })
})

describe('areValidCoordinates', () => {
  it('should return true for valid coordinates', () => {
    expect(areValidCoordinates(10, 10, 20, 20)).toBe(true)
    expect(areValidCoordinates(0, 0, 50, 50)).toBe(true)
    expect(areValidCoordinates(80, 80, 20, 20)).toBe(true)
  })

  it('should return false for negative values', () => {
    expect(areValidCoordinates(-10, 10, 20, 20)).toBe(false)
    expect(areValidCoordinates(10, -10, 20, 20)).toBe(false)
    expect(areValidCoordinates(10, 10, -20, 20)).toBe(false)
  })

  it('should return false for values exceeding bounds', () => {
    expect(areValidCoordinates(110, 10, 20, 20)).toBe(false)
    expect(areValidCoordinates(10, 110, 20, 20)).toBe(false)
  })

  it('should return false when signature extends beyond page', () => {
    expect(areValidCoordinates(90, 90, 20, 20)).toBe(false) // 90 + 20 > 100
    expect(areValidCoordinates(50, 85, 30, 20)).toBe(false) // 85 + 20 > 100
  })

  it('should accept edge case at 100%', () => {
    expect(areValidCoordinates(0, 0, 100, 100)).toBe(true)
    expect(areValidCoordinates(50, 50, 50, 50)).toBe(true)
  })
})

describe('formatFileSize', () => {
  it('should format bytes correctly', () => {
    expect(formatFileSize(0)).toBe('0 Bytes')
    expect(formatFileSize(500)).toBe('500 Bytes')
  })

  it('should format kilobytes correctly', () => {
    expect(formatFileSize(1024)).toBe('1 KB')
    expect(formatFileSize(1536)).toBe('1.5 KB')
  })

  it('should format megabytes correctly', () => {
    expect(formatFileSize(1048576)).toBe('1 MB')
    expect(formatFileSize(5242880)).toBe('5 MB')
  })

  it('should format gigabytes correctly', () => {
    expect(formatFileSize(1073741824)).toBe('1 GB')
  })

  it('should round to 2 decimal places', () => {
    expect(formatFileSize(1536000)).toBe('1.46 MB')
  })
})
