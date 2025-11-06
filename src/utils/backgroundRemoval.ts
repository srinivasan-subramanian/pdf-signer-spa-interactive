/**
 * Background removal utilities for signature images
 * Uses multi-method approach for best results
 */

export type RemovalMethod = 'auto' | 'threshold' | 'edge-aware'

interface RGB {
  r: number
  g: number
  b: number
}

/**
 * Removes background from a signature image using advanced algorithms
 * @param imageDataUrl - Base64 data URL of the image
 * @param options - Configuration options
 * @param options.enabled - Whether to remove background (default: true)
 * @param options.threshold - Brightness threshold 0-255 (default: 230)
 * @param options.method - Removal method (default: 'auto')
 * @returns Promise resolving to processed data URL
 *
 * @example
 * const processed = await removeBackground(imageDataUrl, { threshold: 220 })
 */
export async function removeBackground(
  imageDataUrl: string,
  options: {
    enabled?: boolean
    threshold?: number
    method?: RemovalMethod
  } = {}
): Promise<string> {
  const { enabled = true, threshold = 230, method = 'auto' } = options

  if (!enabled) {
    return imageDataUrl
  }

  return new Promise((resolve, reject) => {
    const img = new Image()

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')

        if (!ctx) {
          reject(new Error('Failed to get canvas context'))
          return
        }

        canvas.width = img.width
        canvas.height = img.height
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, 0)

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const data = imageData.data

        // Detect background color from edges
        const bgColor = detectBackgroundColor(data, canvas.width, canvas.height)

        // Apply removal methods
        removeByColorDistance(data, bgColor, threshold)
        removeByBrightness(data, bgColor, threshold)
        edgeAwareProcessing(data, canvas.width, canvas.height, threshold)

        ctx.putImageData(imageData, 0, 0)
        resolve(canvas.toDataURL('image/png', 1.0))
      } catch (error) {
        reject(error)
      }
    }

    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = imageDataUrl
  })
}

/**
 * Detects the dominant background color by analyzing edge pixels
 */
function detectBackgroundColor(
  data: Uint8ClampedArray,
  width: number,
  height: number
): RGB {
  const edgePixels: RGB[] = []

  // Sample top and bottom edges
  for (let x = 0; x < width; x += 4) {
    const topIdx = x * 4
    const bottomIdx = ((height - 1) * width + x) * 4
    edgePixels.push({ r: data[topIdx], g: data[topIdx + 1], b: data[topIdx + 2] })
    edgePixels.push({ r: data[bottomIdx], g: data[bottomIdx + 1], b: data[bottomIdx + 2] })
  }

  // Sample left and right edges
  for (let y = 0; y < height; y += 4) {
    const leftIdx = y * width * 4
    const rightIdx = (y * width + width - 1) * 4
    edgePixels.push({ r: data[leftIdx], g: data[leftIdx + 1], b: data[leftIdx + 2] })
    edgePixels.push({ r: data[rightIdx], g: data[rightIdx + 1], b: data[rightIdx + 2] })
  }

  // Calculate average background color
  if (edgePixels.length === 0) {
    return { r: 255, g: 255, b: 255 } // Default to white
  }

  const sum = edgePixels.reduce(
    (acc, pixel) => ({
      r: acc.r + pixel.r,
      g: acc.g + pixel.g,
      b: acc.b + pixel.b,
    }),
    { r: 0, g: 0, b: 0 }
  )

  return {
    r: Math.round(sum.r / edgePixels.length),
    g: Math.round(sum.g / edgePixels.length),
    b: Math.round(sum.b / edgePixels.length),
  }
}

/**
 * Method 1: Remove pixels similar to detected background color
 */
function removeByColorDistance(
  data: Uint8ClampedArray,
  bgColor: RGB,
  threshold: number
): void {
  const maxDistance = (255 - threshold) * 2

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]

    const colorDistance = Math.sqrt(
      (r - bgColor.r) ** 2 + (g - bgColor.g) ** 2 + (b - bgColor.b) ** 2
    )

    if (colorDistance < maxDistance) {
      data[i + 3] = 0 // Set alpha to transparent
    }
  }
}

/**
 * Method 2: Brightness-based removal with adaptive threshold
 */
function removeByBrightness(
  data: Uint8ClampedArray,
  bgColor: RGB,
  threshold: number
): void {
  const bgBrightness = 0.299 * bgColor.r + 0.587 * bgColor.g + 0.114 * bgColor.b

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue // Skip already transparent

    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]

    const brightness = 0.299 * r + 0.587 * g + 0.114 * b
    const adaptiveThreshold = Math.max(threshold, bgBrightness - 20)

    if (brightness > adaptiveThreshold) {
      // Check if pixel is neutral (grayscale-ish)
      const isNeutral = Math.abs(r - g) < 40 && Math.abs(g - b) < 40 && Math.abs(r - b) < 40

      if (isNeutral) {
        data[i + 3] = 0
      }
    }
  }
}

/**
 * Method 3: Edge-aware processing to preserve signature details
 */
function edgeAwareProcessing(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  threshold: number
): void {
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4

      if (data[idx + 3] === 0) continue // Skip already transparent

      const r = data[idx]
      const g = data[idx + 1]
      const b = data[idx + 2]
      const brightness = 0.299 * r + 0.587 * g + 0.114 * b

      if (brightness > threshold - 20) {
        // Count dark neighbors
        let darkNeighbors = 0

        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue

            const nIdx = ((y + dy) * width + (x + dx)) * 4
            const nBrightness =
              0.299 * data[nIdx] + 0.587 * data[nIdx + 1] + 0.114 * data[nIdx + 2]

            if (nBrightness < threshold - 50) {
              darkNeighbors++
            }
          }
        }

        // If mostly surrounded by dark pixels, keep it (likely signature content)
        // If surrounded by light pixels, make it transparent (likely background)
        if (darkNeighbors < 2) {
          data[idx + 3] = 0
        } else if (darkNeighbors < 4) {
          // Partial transparency for edges
          data[idx + 3] = Math.max(100, data[idx + 3] - 50)
        }
      }
    }
  }
}

/**
 * Calculates pixel brightness using luminance formula
 */
export function calculateBrightness(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b
}

/**
 * Calculates Euclidean distance between two colors
 */
export function colorDistance(c1: RGB, c2: RGB): number {
  return Math.sqrt((c1.r - c2.r) ** 2 + (c1.g - c2.g) ** 2 + (c1.b - c2.b) ** 2)
}
