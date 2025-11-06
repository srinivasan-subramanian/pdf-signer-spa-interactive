/**
 * Constants for user interaction behaviors
 */

/** Minimum signature size as percentage of page width (prevents tracking pixels) */
export const MIN_SIGNATURE_SIZE = 0.01; // 1%

/** Minimum signature height as percentage of page height */
export const MIN_SIGNATURE_HEIGHT = 0.005; // 0.5%

/** Touch movement threshold in pixels to distinguish tap from drag */
export const TOUCH_MOVEMENT_THRESHOLD = 5;

/** Drag movement threshold in pixels for desktop */
export const DRAG_MOVEMENT_THRESHOLD = 10;

/** Resize handle hitbox threshold in pixels */
export const RESIZE_HANDLE_THRESHOLD = 15;

/** Duration in ms to trigger long-press action on mobile */
export const LONG_PRESS_DURATION = 500;

/** Minimum time between signature placements in ms (rate limiting) */
export const PLACEMENT_DEBOUNCE_MS = 100;

/** Size of resize handle in pixels */
export const RESIZE_HANDLE_SIZE = 32;

/** Size of resize handle on mobile devices in pixels */
export const RESIZE_HANDLE_SIZE_MOBILE = 44;

/** Default signature width in pixels when placing */
export const DEFAULT_SIGNATURE_WIDTH = 220;

/** Default signature height in pixels when placing */
export const DEFAULT_SIGNATURE_HEIGHT = 60;
