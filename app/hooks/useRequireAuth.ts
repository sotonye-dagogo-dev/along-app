"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./useAuth";

export function useRequireAuth(redirectTo = "/login") {
  const { user, isLoading, isGuest, sessionResolved } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // A transient failure leaves `sessionResolved` false. Never redirect a
    // possibly-signed-in user to /login on a blip.
    if (sessionResolved && !isLoading && !user && redirectTo) {
      router.push(redirectTo);
    }
  }, [user, isLoading, sessionResolved, redirectTo, router]);

  return { user, isLoading, isGuest };
}
