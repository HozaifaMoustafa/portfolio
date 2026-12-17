// Mutable animation state shared between the DOM (GSAP) and the 3D scene (useFrame).
// GSAP tweens these numbers; the scene reads them every frame. Never put this in React state.
export const heroState = {
  assemble: 0, // 0 → 1: the six stars fly into the H's points
  stems: 0, // 0 → 1: the two stems grow
  feather: 0, // 0 → 1: the feather sweeps in and its shaft completes the crossbar
  scroll: 0, // 0 → 1: progress of scrolling past the hero
  pointerX: 0, // -1 → 1
  pointerY: 0, // -1 → 1
  // Portrait only: the free vertical band above the copy, as fractions of the hero's height (0 = top).
  bandTop: 0.1,
  bandBottom: 0.38,
};

export function settleHero() {
  heroState.assemble = 1;
  heroState.stems = 1;
  heroState.feather = 1;
}
