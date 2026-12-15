"use client";
import { useCallback, useSyncExternalStore } from "react";

const KEY = "code-council:access-token";
const listeners = new Set<() => void>();

/**
 * A share link can carry the token in the URL fragment (`/#token=…`). Fragments are
 * never sent to the server; the token is saved and the fragment removed at once.
 */
function adoptTokenFromHash() {
  const match = /(?:^#|&)token=([^&]+)/.exec(window.location.hash);
  if (!match) return;
  localStorage.setItem(KEY, decodeURIComponent(match[1]));
  history.replaceState(null, "", window.location.pathname + window.location.search);
}

function subscribe(listener: () => void) {
  adoptTokenFromHash();
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

const read = () => localStorage.getItem(KEY) ?? "";

/** The run access token, kept in localStorage so visitors type it once. */
export function useAccessToken(): [string, (token: string) => void] {
  const token = useSyncExternalStore(subscribe, read, () => "");
  const setToken = useCallback((next: string) => {
    if (next) localStorage.setItem(KEY, next);
    else localStorage.removeItem(KEY);
    listeners.forEach((l) => l());
  }, []);
  return [token, setToken];
}
