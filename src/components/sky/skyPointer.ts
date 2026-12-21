/**
 * Pointer position over the work sky, -1..1 on each axis. Written by WorkSky, read by SkyBackdrop.
 * Lives in its own module so WorkSky doesn't import SkyBackdrop (and three.js) statically:
 * that made every page that prefetches /work download the whole 3D bundle.
 */
export const skyPointer = { x: 0, y: 0 };
