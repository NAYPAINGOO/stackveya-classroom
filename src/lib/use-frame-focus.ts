"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * True while keyboard/mouse focus is inside an <iframe> within `container`.
 * Browsers do not match :focus on an iframe once its (cross-origin) document has focus,
 * so the wrapper draws the focus ring instead (WCAG 2.4.7 Focus Visible).
 */
export function useFrameFocus(container: RefObject<HTMLElement | null>): boolean {
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    const check = () => window.setTimeout(() => {
      const active = document.activeElement;
      setFocused(!!active && active.tagName === "IFRAME" && !!container.current?.contains(active));
    }, 0);
    window.addEventListener("blur", check);
    window.addEventListener("focus", check);
    document.addEventListener("focusin", check);
    return () => { window.removeEventListener("blur", check); window.removeEventListener("focus", check); document.removeEventListener("focusin", check); };
  }, [container]);
  return focused;
}
