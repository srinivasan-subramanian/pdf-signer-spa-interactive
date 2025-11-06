/**
 * Constants for PDF rendering and canvas operations
 */

/** Scale factor for PDF rendering (higher = better quality, slower) */
export const PDF_RENDER_SCALE = 1.5;

/** Canvas device pixel ratio for high-DPI displays */
export const CANVAS_DPR = window.devicePixelRatio || 1;

/** Font family for typed signatures */
export const SIGNATURE_FONT_FAMILY = '"Brush Script MT", "Lucida Handwriting", cursive';

/** Font size multiplier for typed signatures relative to canvas height */
export const SIGNATURE_FONT_SIZE_RATIO = 0.6;

/** Background color for signature canvas */
export const SIGNATURE_CANVAS_BG = '#ffffff';

/** Signature pen color */
export const SIGNATURE_PEN_COLOR = '#000000';

/** Selection border color for active signature */
export const SELECTION_BORDER_COLOR = 'red';

/** Resize handle color */
export const RESIZE_HANDLE_COLOR = 'dodgerblue';
