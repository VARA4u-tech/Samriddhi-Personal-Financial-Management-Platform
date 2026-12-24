import { useEffect, useState } from "react";

export const CONSENT_STORAGE_KEY = "samriddhi_legal_consent";
export const LEGAL_POLICY_VERSION = "2026-12-25";
export const LEGAL_LAST_UPDATED = "December 25, 2026";
export const LEGAL_CONTACT_EMAIL = "support@samriddhi.dev";
export const CONSENT_CHANGED_EVENT = "samriddhi:consent-changed";

const BYPASSED_CONSENT_ROUTES = new Set([
  "/privacy-policy",
  "/terms-and-conditions",
  "/help-center",
  "/contact-us",
]);

export interface ConsentRecord {
  accepted: boolean;
  version: string;
  acceptedAt: string;
}

function getSafeLocalStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Reads and validates the persisted legal consent record from storage. */
export function readConsentRecord(
  storage: Pick<Storage, "getItem"> | null = getSafeLocalStorage(),
): ConsentRecord | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("accepted" in parsed) ||
      !("version" in parsed) ||
      !("acceptedAt" in parsed)
    ) {
      return null;
    }
    const candidate = parsed as Record<string, unknown>;
    const accepted = candidate["accepted"];
    const version = candidate["version"];
    const acceptedAt = candidate["acceptedAt"];
    if (
      typeof accepted !== "boolean" ||
      typeof version !== "string" ||
      typeof acceptedAt !== "string"
    ) {
      return null;
    }
    return {
      accepted,
      version,
      acceptedAt,
    };
  } catch {
    return null;
  }
}

/** Returns true only when the user has explicitly accepted the active policy version. */
export function hasValidConsent(
  storage: Pick<Storage, "getItem"> | null = getSafeLocalStorage(),
  expectedVersion: string = LEGAL_POLICY_VERSION,
): boolean {
  const record = readConsentRecord(storage);
  return Boolean(record && record.accepted && record.version === expectedVersion);
}

/** Persists explicit consent acceptance to localStorage and notifies mounted listeners. */
export function saveConsentAcceptance(
  storage: Pick<Storage, "setItem"> | null = getSafeLocalStorage(),
  version: string = LEGAL_POLICY_VERSION,
): ConsentRecord {
  const record: ConsentRecord = {
    accepted: true,
    version,
    acceptedAt: new Date().toISOString(),
  };
  if (storage) {
    try {
      storage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage quota / private-browsing write failures; React state still reflects choice.
    }
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT));
  }
  return record;
}

/** Removes any stored consent record (useful for tests or resetting consent). */
export function clearConsentRecord(
  storage: Pick<Storage, "removeItem"> | null = getSafeLocalStorage(),
): void {
  if (storage) {
    try {
      storage.removeItem(CONSENT_STORAGE_KEY);
    } catch {
      // Ignore storage access errors.
    }
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT));
  }
}

/**
 * Allows visitors to read legal & support pages freely before returning to accept terms.
 */
export function shouldBypassConsentGate(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  return BYPASSED_CONSENT_ROUTES.has(normalized);
}

/** Subscribes a React component to first-time visitor consent state. */
export function useLegalConsent() {
  const [hasConsented, setHasConsented] = useState<boolean>(() => hasValidConsent());
  const [consentRecord, setConsentRecord] = useState<ConsentRecord | null>(() =>
    readConsentRecord(),
  );

  useEffect(() => {
    const sync = () => {
      setHasConsented(hasValidConsent());
      setConsentRecord(readConsentRecord());
    };

    const handleStorage = (event: StorageEvent) => {
      if (!event.key || event.key === CONSENT_STORAGE_KEY) {
        sync();
      }
    };

    window.addEventListener(CONSENT_CHANGED_EVENT, sync);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(CONSENT_CHANGED_EVENT, sync);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const acceptTerms = () => {
    const record = saveConsentAcceptance();
    setConsentRecord(record);
    setHasConsented(true);
    return record;
  };

  return {
    hasConsented,
    consentRecord,
    acceptTerms,
  };
}
