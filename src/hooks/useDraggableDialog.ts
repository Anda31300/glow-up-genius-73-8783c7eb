import { useEffect } from 'react';

/**
 * Desktop-only dialog dragging (Liquid Glass wow calibration 2026-07-11).
 *
 * Moving a glass pane over content is what makes the refraction visible —
 * position-only transform changes cost nothing (no vendor refresh needed).
 *
 * Safety contract:
 *  - opt-in per dialog (Dialog primitive stays non-draggable by default);
 *  - pointer-fine devices only — never mobile/touch;
 *  - drag zone = top strip (DRAG_ZONE_PX) so content clicks are untouched;
 *  - interactive elements (buttons/inputs/links) inside the zone never drag;
 *  - clamped to the viewport; position resets naturally on reopen (Radix
 *    unmounts the node on close);
 *  - focus trap / a11y / z-index untouched — only a CSS transform moves.
 */

const DRAG_ZONE_PX = 56;
const VIEWPORT_MARGIN = 24;

export const useDraggableDialog = (el: HTMLElement | null, enabled: boolean) => {
  useEffect(() => {
    if (!el || !enabled) return;
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let dx = 0;
    let dy = 0;
    let startX = 0;
    let startY = 0;
    let baseDx = 0;
    let baseDy = 0;
    let dragging = false;

    // The shared DialogContent centers itself with translate(-50%,-50%);
    // dragging adds a pixel offset on top of that centering.
    const applyTransform = () => {
      el.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    };

    const clamp = () => {
      const rect = el.getBoundingClientRect();
      const minDx = dx - (rect.left - VIEWPORT_MARGIN);
      const maxDx = dx + (window.innerWidth - VIEWPORT_MARGIN - rect.right);
      const minDy = dy - (rect.top - VIEWPORT_MARGIN);
      const maxDy = dy + (window.innerHeight - VIEWPORT_MARGIN - rect.bottom);
      dx = Math.min(Math.max(dx, minDx), maxDx);
      dy = Math.min(Math.max(dy, minDy), maxDy);
    };

    const isInteractive = (t: EventTarget | null) =>
      t instanceof Element && !!t.closest('button, a, input, textarea, select, [role="button"]');

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const rect = el.getBoundingClientRect();
      if (e.clientY - rect.top > DRAG_ZONE_PX) return;
      if (isInteractive(e.target)) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      baseDx = dx;
      baseDy = dy;
      el.setPointerCapture(e.pointerId);
      el.classList.add('lg-dragging');
      e.preventDefault(); // no text selection / no accidental click
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      dx = baseDx + (e.clientX - startX);
      dy = baseDy + (e.clientY - startY);
      clamp();
      applyTransform();
    };

    const endDrag = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      el.classList.remove('lg-dragging');
      try { el.releasePointerCapture(e.pointerId); } catch { /* already released */ }
    };

    el.classList.add('lg-draggable');
    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);

    return () => {
      el.classList.remove('lg-draggable', 'lg-dragging');
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', endDrag);
      el.removeEventListener('pointercancel', endDrag);
      el.style.transform = '';
    };
  }, [el, enabled]);
};
