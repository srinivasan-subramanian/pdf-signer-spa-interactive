import * as pdfjsLib from 'pdfjs-dist'
import type { PDFPageProxy } from 'pdfjs-dist'
import 'pdfjs-dist/build/pdf.worker.mjs'

type Size = { width: number; height: number }

/**
 * Renders a PDF file to an array of canvas elements, one per page
 * @param file - The PDF file to render
 * @returns Object containing canvas elements and their sizes
 */
export async function renderPdfToCanvases(file: File): Promise<{
  canvases: HTMLCanvasElement[]
  sizes: Size[]
}> {
  const data = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data }).promise
  const canvases: HTMLCanvasElement[] = []
  const sizes: Size[] = []

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const viewport = page.getViewport({ scale: 1.5 })
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!

    canvas.width = viewport.width
    canvas.height = viewport.height

    // Render page to canvas - type assertion for PDF.js render promise
    const renderContext = {
      canvasContext: ctx,
      viewport: viewport,
    }
    await (page.render(renderContext) as any).promise

    canvases.push(canvas)
    sizes.push({ width: viewport.width, height: viewport.height })
  }

  return { canvases, sizes }
}