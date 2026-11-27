"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const TAWK_SRC = "https://embed.tawk.to/6b0983b2de73c13d000f983c/1k8eiksiq";

export default function TawkWidget() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  // Toggle visibility when navigating between admin and non-admin.
  // Covers the case where the script is already loaded and the user lands on /admin.
  useEffect(() => {
    const api = window.Tawk_API;
    if (!api) return;
    if (isAdmin) {
      if (typeof api.hideWidget === "function") api.hideWidget();
    } else {
      if (typeof api.showWidget === "function") api.showWidget();
    }
  }, [isAdmin]);

  // Inject the script once, only after the user has visited a non-admin page.
  useEffect(() => {
    if (isAdmin) return;
    if (typeof window === "undefined") return;
    if (window.__tawkInjected) return;

    window.__tawkInjected = true;
    window.Tawk_API = window.Tawk_API || {};
    window.Tawk_LoadStart = new Date();

    const s1 = document.createElement("script");
    s1.async = true;
    s1.src = TAWK_SRC;
    s1.charset = "UTF-8";
    s1.setAttribute("crossorigin", "*");

    const s0 = document.getElementsByTagName("script")[0];
    s0.parentNode.insertBefore(s1, s0);
  }, [isAdmin]);

  return null;
}