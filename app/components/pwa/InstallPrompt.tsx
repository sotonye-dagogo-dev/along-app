"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Smartphone, X, ChevronDown, ChevronUp, HelpCircle } from "lucide-react";
import { useTranslation } from "@/app/providers/I18nProvider";
import { toastService } from "@/app/lib/services/toastService";
import {
  PWA_INSTALL_CONFIG,
  PWA_FAQ_LINKS,
  isStandaloneDisplay,
} from "@/app/lib/config/pwa";
import { FLOATING_UI_CONFIG, laneBottom } from "@/app/lib/config/floatingUi";
import { useOnlineStatus } from "@/app/providers/OnlineStatusProvider";
import { isLikelyIos } from "@/app/lib/config/pushPrompt";
import { PWA_INSTALL_NOTICE_EVENT } from "@/app/lib/config/guestTourNotice";
import { trackAnalyticsEvent } from "@/app/lib/analytics";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function readLocal(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocal(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private-mode safe */
  }
}

/** Let serialized global notices (guest tour prompt) take the next turn. */
function notifyInstallNoticeChanged(): void {
  try {
    window.dispatchEvent(new CustomEvent(PWA_INSTALL_NOTICE_EVENT));
  } catch {
    /* non-critical */
  }
}

function detectInstallPlatform(): "ios" | "android" | "desktop" | "unknown" {
  try {
    const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
    if (!ua) return "unknown";
    if (isLikelyIos(ua)) return "ios";
    if (/android/i.test(ua)) return "android";
    if (/windows|macintosh|mac os x|linux|cros/i.test(ua)) return "desktop";
  } catch {
    /* UA unavailable, report unknown rather than guessing */
  }
  return "unknown";
}

/**
 * PWA install notice — global, non-interfering, config-driven.
 *
 * - Listens for `beforeinstallprompt` (Chromium/Android/desktop) and defers
 *   it; Install runs inside the click gesture so the browser sheet appears.
 * - No BIP (iOS/Firefox): renders manual guidance (Add to Home Screen /
 *   browser-menu install) instead of silence.
 * - Already-installed (standalone display-mode / `appinstalled` / local
 *   flag) or recently-dismissed (14-day TTL) → renders nothing.
 * - Fixed bottom card, collapsible to a corner pill, capped width, safe-area
 *   aware — never covers the offline banner or blocks interaction.
 * - Guests included (installing needs no account). Never throws; SSR-safe.
 */
export function InstallPrompt() {
  const { t } = useTranslation();
  const { isOnline } = useOnlineStatus();
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  // iOS is read from the UA once after mount — never during render, so the
  // server and client first paint always match (hydration #418, text nodes).
  const [isIos, setIsIos] = useState(false);
  const deferredRef = useRef<BeforeInstallPromptEvent | null>(null);
  // Fresh flag refs for the beforeinstallprompt handler (closure is created
  // once on mount, long before installed/dismissed state may flip).
  const installedRef = useRef(false);
  const dismissedRef = useRef(false);
  // `appinstalled` and the accepted prompt often both fire. Count the install
  // once per session.
  const installTrackedRef = useRef(false);

  const trackInstall = useCallback(() => {
    if (installTrackedRef.current) return;
    installTrackedRef.current = true;
    trackAnalyticsEvent("pwa_install", { platform: detectInstallPlatform() });
  }, []);

  const copy = PWA_INSTALL_CONFIG.copy;
  const tt = useCallback(
    (key: string, fallback: string) => {
      try {
        const v = t(key);
        return v === key ? fallback : v;
      } catch {
        return fallback;
      }
    },
    [t],
  );

  useEffect(() => {
    try {
      setIsIos(typeof navigator !== "undefined" && isLikelyIos(navigator.userAgent));
    } catch {
      /* generic help — keep false */
    }
    try {
      if (isStandaloneDisplay()) {
        installedRef.current = true;
        setInstalled(true);
        writeLocal(PWA_INSTALL_CONFIG.storage.installedKey, "1");
        return;
      }
      if (readLocal(PWA_INSTALL_CONFIG.storage.installedKey) === "1") {
        installedRef.current = true;
        setInstalled(true);
        return;
      }
      const dismissedAt = Number(
        readLocal(PWA_INSTALL_CONFIG.storage.dismissedAtKey) ?? "0",
      );
      if (
        dismissedAt > 0 &&
        Date.now() - dismissedAt < PWA_INSTALL_CONFIG.storage.dismissTtlMs
      ) {
        dismissedRef.current = true;
        setDismissed(true);
      }
    } catch {
      /* ignore — prompt stays visible as fallback */
    }

    const onBip = (e: Event) => {
      // Suppress the browser's own mini-infobar only when our deferred card
      // will actually render — not when already installed or recently
      // dismissed (Chrome logs "beforeinstallprompt event not shown" if the
      // prompt is cancelled without a visible candidate UI).
      const cardWillRender = !installedRef.current && !dismissedRef.current;
      if (cardWillRender) {
        try {
          e.preventDefault();
        } catch {
          /* some browsers throw when already handled */
        }
      }
      const bip = e as BeforeInstallPromptEvent;
      deferredRef.current = bip;
      setDeferred(bip);
    };
    const onInstalled = () => {
      installedRef.current = true;
      setInstalled(true);
      setDeferred(null);
      deferredRef.current = null;
      writeLocal(PWA_INSTALL_CONFIG.storage.installedKey, "1");
      notifyInstallNoticeChanged();
      trackInstall();
      try {
        toastService.success(copy.installedToast);
      } catch {
        /* toast is best-effort */
      }
    };
    try {
      window.addEventListener("beforeinstallprompt", onBip);
      window.addEventListener("appinstalled", onInstalled);
    } catch {
      /* non-critical */
    }
    return () => {
      try {
        window.removeEventListener("beforeinstallprompt", onBip);
        window.removeEventListener("appinstalled", onInstalled);
      } catch {
        /* ignore */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dismiss = useCallback(() => {
    dismissedRef.current = true;
    setDismissed(true);
    writeLocal(PWA_INSTALL_CONFIG.storage.dismissedAtKey, String(Date.now()));
    notifyInstallNoticeChanged();
  }, []);

  const install = useCallback(async () => {
    const bip = deferredRef.current ?? deferred;
    if (!bip) {
      // No deferred prompt — nothing to trigger; show manual guidance.
      setShowHelp(true);
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      await bip.prompt();
      const choice = await bip.userChoice.catch(
        () => ({ outcome: "dismissed" }) as { outcome: "accepted" | "dismissed" },
      );
      if (choice.outcome === "accepted") {
        installedRef.current = true;
        setInstalled(true);
        writeLocal(PWA_INSTALL_CONFIG.storage.installedKey, "1");
        notifyInstallNoticeChanged();
        trackInstall();
        try {
          toastService.success(copy.installedToast);
        } catch {
          /* ignore */
        }
      } else {
        dismiss();
      }
    } catch {
      setShowHelp(true);
    } finally {
      deferredRef.current = null;
      setDeferred(null);
      setBusy(false);
    }
  }, [busy, copy.installedToast, deferred, dismiss, trackInstall]);

  if (installed || dismissed) return null;

  // Lane discipline: above the tab bar when online; one lane higher while the
  // offline banner occupies the lower lane — the two cards never overlap.
  const lane = isOnline
    ? FLOATING_UI_CONFIG.lanes.installBottomOnlinePx
    : FLOATING_UI_CONFIG.lanes.installBottomOfflinePx;
  const laneStyle = laneBottom(lane);

  const title = tt("pwa.installTitle", copy.title);
  const body = tt("pwa.installBody", copy.body);
  const installLabel = tt("pwa.installCta", copy.install);
  const laterLabel = tt("pwa.installLater", copy.later);
  // Derived from the effect-owned flag — the UA is never read in render, so
  // server HTML and the client's first paint always agree (hydration #418).
  const helpLine = isIos ? copy.iosHelp : copy.manualHelp;

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        aria-expanded={false}
        aria-label={title}
        title={title}
        style={{
          position: "fixed",
          right: 12,
          bottom: laneStyle,
          zIndex: 55,
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "8px 12px",
          borderRadius: 999,
          border: "1px solid var(--color-border, #E5E7EB)",
          background: "var(--color-bg-card, #FFFFFF)",
          color: "var(--color-text-primary, #1A1A1A)",
          boxShadow: "0 8px 28px rgba(0,0,0,.18)",
          fontSize: 12,
          fontWeight: 700,
          cursor: "pointer",
          maxWidth: "calc(100vw - 24px)",
        }}
      >
        <Smartphone size={14} aria-hidden />
        {title}
        <ChevronUp size={14} aria-hidden />
      </button>
    );
  }

  return (
    <div
      role="note"
      aria-live="polite"
      aria-label={title}
      style={{
        position: "fixed",
        left: 12,
        right: 12,
        bottom: laneStyle,
        zIndex: 55,
        margin: "0 auto",
        maxWidth: 480,
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        padding: "10px 12px",
        borderRadius: 12,
        border: "1px solid var(--color-border, #E5E7EB)",
        background: "var(--color-bg-card, #FFFFFF)",
        color: "var(--color-text-primary, #1A1A1A)",
        boxShadow: "0 8px 28px rgba(0,0,0,.18)",
        fontSize: 13,
        paddingBottom: "calc(10px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      <Smartphone size={18} aria-hidden style={{ flexShrink: 0, marginTop: 2 }} />
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "block", fontWeight: 700 }}>{title}</span>
        <span
          style={{
            display: "block",
            marginTop: 2,
            opacity: 0.85,
            lineHeight: 1.45,
          }}
        >
          {body}
        </span>
        {(showHelp || !deferred) && (
          <span
            style={{
              display: "block",
              marginTop: 6,
              fontSize: 12,
              opacity: 0.9,
              lineHeight: 1.45,
            }}
          >
            {helpLine}
          </span>
        )}
      </span>
      <span
        style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 }}
      >
        {deferred ? (
          <button
            type="button"
            onClick={() => void install()}
            disabled={busy}
            style={{
              background: "var(--color-primary, #00623B)",
              color: "var(--color-text-inverse, #FFFFFF)",
              border: "none",
              borderRadius: 8,
              padding: "6px 12px",
              fontWeight: 600,
              cursor: busy ? "not-allowed" : "pointer",
              opacity: busy ? 0.6 : 1,
              whiteSpace: "nowrap",
            }}
          >
            {busy ? copy.installing : installLabel}
          </button>
        ) : (
          <Link
            href={PWA_FAQ_LINKS.installHelp}
            aria-label={copy.howTo}
            title={copy.howTo}
            style={{
              background: "transparent",
              color: "inherit",
              border: "1px solid currentColor",
              borderRadius: 8,
              padding: "6px 12px",
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              textDecoration: "none",
            }}
          >
            <HelpCircle size={14} aria-hidden />
            {copy.howTo}
          </Link>
        )}
        <button
          type="button"
          onClick={dismiss}
          disabled={busy}
          aria-label={copy.dismissed}
          title={copy.dismissed}
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            fontSize: 12,
            opacity: 0.8,
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            color: "inherit",
          }}
        >
          <X size={14} aria-hidden />
          {laterLabel}
        </button>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label={tt("pwa.collapse", "Minimize")}
          title={tt("pwa.collapse", "Minimize")}
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            fontSize: 12,
            opacity: 0.7,
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            color: "inherit",
          }}
        >
          <ChevronDown size={14} aria-hidden />
          {tt("pwa.collapse", "Minimize")}
        </button>
        {deferred && (
          <Link
            href={PWA_FAQ_LINKS.installHelp}
            aria-label={copy.howTo}
            title={copy.howTo}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              fontSize: 12,
              opacity: 0.7,
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              color: "inherit",
              textDecoration: "none",
            }}
          >
            <HelpCircle size={14} aria-hidden />
            {copy.howTo}
          </Link>
        )}
      </span>
    </div>
  );
}
