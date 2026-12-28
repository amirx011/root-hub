let frame = 0;
let pending = null;

/**
 * Moves a soft accent spotlight to the cursor inside cards that opt in.
 * Updates are batched into one rAF and written straight to CSS variables,
 * so hovering never triggers a React render.
 */
export function trackSpotlight(event) {
  if (event.pointerType && event.pointerType !== 'mouse') return;
  const node = event.currentTarget;
  if (!node) return;
  const rect = node.getBoundingClientRect();
  pending = {
    node,
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    if (!pending) return;
    pending.node.style.setProperty('--spot-x', `${pending.x}px`);
    pending.node.style.setProperty('--spot-y', `${pending.y}px`);
    pending = null;
  });
}
