"use client";

import React, { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (isStandalone) return;

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice = /iphone|ipad|ipod/.test(ua);
    if (iosDevice) {
      setIsIos(true);
      setShowBanner(true);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setShowBanner(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setShowBanner(false);
    }
    setDeferredPrompt(null);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed top-16 inset-x-0 z-40 px-3 pointer-events-none">
      <div className="max-w-md mx-auto bg-[#f8f9fc] text-[#1e1b4b] border-2 border-purple-300 rounded-2xl p-3 shadow-2xl flex items-center justify-between gap-2.5 pointer-events-auto">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-r from-[#ff4b4b] to-[#ff7b39] text-white font-black text-xs flex items-center justify-center shrink-0">
            AVN
          </span>
          <div className="min-w-0">
            <p className="text-xs font-black text-[#1e1b4b] truncate">
              Install AVN Enterprises App
            </p>
            {isIos ? (
              <p className="text-[10px] text-slate-600 leading-tight">
                Safari mein neeche Share dabakar{" "}
                <strong>&quot;Add to Home Screen&quot;</strong> karein
              </p>
            ) : (
              <p className="text-[10px] text-slate-600 truncate">
                Home screen par icon lagayein — 1 click mein order karein
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!isIos && deferredPrompt && (
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#ec4899] to-[#f59e0b] hover:opacity-95 text-white text-xs font-extrabold shadow cursor-pointer"
            >
              Install
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowBanner(false)}
            aria-label="Close"
            className="px-2 py-1 rounded-lg hover:bg-[#e8d3b0] text-[#4b1e0e] font-bold text-xs"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}