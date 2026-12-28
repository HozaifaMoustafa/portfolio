/** A New York cab seen from above, 34 × 16, centred on x, y. `dark` (0 to 1) turns the headlights on. */
export function drawCab(c: CanvasRenderingContext2D, x: number, y: number, dir: number, alpha: number, dark: number) {
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  if (dark > 0.05) {
    const beam = c.createLinearGradient(16, 0, 46, 0);
    beam.addColorStop(0, `rgba(255,240,190,${0.5 * dark * alpha})`);
    beam.addColorStop(1, "rgba(255,240,190,0)");
    c.fillStyle = beam;
    c.beginPath();
    c.moveTo(16, -5);
    c.lineTo(46, -10);
    c.lineTo(46, 10);
    c.lineTo(16, 5);
    c.fill();
  }
  c.globalAlpha = alpha;
  c.fillStyle = "#f7b500";
  c.beginPath();
  c.roundRect(-17, -8, 34, 16, 5);
  c.fill();
  c.fillStyle = "#161204";
  c.beginPath();
  c.roundRect(5, -6, 5, 12, 1.5);
  c.roundRect(-12, -5.5, 4, 11, 1.5);
  c.fill();
  c.fillStyle = "#fffbe9";
  c.fillRect(-3.5, -3, 4, 6);
  c.restore();
}
