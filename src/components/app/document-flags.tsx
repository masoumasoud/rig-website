"use client";

import { useLayoutEffect } from "react";

/**
 * Puts back what the boot script marked on <html>. React renders the whole document again on the
 * client after some errors (a service page that does not exist is one), which drops those marks and
 * the app layout with them.
 */
export function DocumentFlags() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add("js");
    try {
      const text = localStorage.getItem("rig-text");
      if (text) root.dataset.text = text;
    } catch {}
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) root.dataset.motion = "none";
  });
  return null;
}
