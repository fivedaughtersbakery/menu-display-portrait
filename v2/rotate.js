/**
 * rotate.js — optional ?rotate=90|270 for a portrait screen mounted on a landscape TV.
 *
 * With ?rotate=90 (clockwise) or ?rotate=270 (counter-clockwise), this page becomes a host:
 * it hides its own content and shows the normal v2 page (same URL, minus rotate) in a
 * 1080×1920 iframe, rotated with a CSS transform to fill the landscape viewport. An iframe
 * rather than rotating this page because the v2 styles size everything in vh/vw, and those
 * must measure a 1080×1920 portrait viewport to give the portrait layout.
 *
 * menu.js and panel.js do nothing in the host (window.FDB_ROTATE_HOST). Without the param,
 * or inside the iframe, this script does nothing at all.
 */
(function () {
  "use strict";

  const params = new URLSearchParams(location.search);
  const deg = params.get("rotate");
  if ((deg !== "90" && deg !== "270") || window.self !== window.top) return;

  window.FDB_ROTATE_HOST = true;
  const W = 1080, H = 1920;   // the portrait layout's reference size

  // The page's meta viewport pins width=1080 for the portrait screen; the host needs the
  // device's own landscape viewport.
  const vp = document.querySelector('meta[name="viewport"]');
  if (vp) vp.setAttribute("content", "width=device-width, initial-scale=1.0");

  const style = document.createElement("style");
  style.textContent = `
    html, body { margin: 0 !important; padding: 0 !important; width: 100% !important; height: 100% !important;
                 overflow: hidden !important; background: #000 !important; font-size: 16px !important; }
    body > :not(#fdb-rotate) { display: none !important; }
    #fdb-rotate { position: fixed; left: 0; top: 0; width: ${W}px; height: ${H}px; border: 0;
                  transform-origin: 0 0; display: block; }`;
  document.head.appendChild(style);

  params.delete("rotate");
  const q = params.toString();
  const src = location.pathname + (q ? "?" + q : "") + location.hash;

  /** Fit the rotated 1920×1080 box to the viewport (scale 1 at 1920×1080), centred. */
  function place(frame) {
    const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    const k = Math.min(vw / H, vh / W);
    const dx = (vw - H * k) / 2, dy = (vh - W * k) / 2;
    // Applied right to left: rotate about the top-left corner, move the rotated box back
    // into view, then scale and centre it.
    const back = deg === "90" ? `translate(${H}px, 0)` : `translate(0, ${W}px)`;
    frame.style.transform = `translate(${dx}px, ${dy}px) scale(${k}) ${back} rotate(${deg}deg)`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const frame = document.createElement("iframe");
    frame.id = "fdb-rotate";
    frame.title = document.title;
    frame.setAttribute("scrolling", "no");
    frame.src = src;
    document.body.appendChild(frame);
    place(frame);
    window.addEventListener("resize", () => place(frame));
  });
})();
