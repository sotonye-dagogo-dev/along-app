"use client";

import { sendGAEvent } from "@next/third-parties/google";

export type AnalyticsEventParams = {
  route_shared: { method?: "native_share" | "clipboard" | "link" };
  route_searched: {
    result_count?: number;
    search_type?: "routes" | "posts" | "users";
  };
  pwa_install: { platform?: "ios" | "android" | "desktop" | "unknown" };
  sign_up: { method?: "email" | "google" };
};

export type AnalyticsEventName = keyof AnalyticsEventParams;

/** Send a typed custom event without including route text or other user data. */
export function trackAnalyticsEvent<EventName extends AnalyticsEventName>(
  eventName: EventName,
  params?: AnalyticsEventParams[EventName],
): void {
  if (!process.env.NEXT_PUBLIC_GA_ID) return;

  sendGAEvent("event", eventName, params ?? {});
}
