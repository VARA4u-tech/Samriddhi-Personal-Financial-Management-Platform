import assert from "node:assert/strict";
import { describe, it } from "vitest";
import {
  clearConsentRecord,
  CONSENT_STORAGE_KEY,
  hasValidConsent,
  LEGAL_POLICY_VERSION,
  readConsentRecord,
  saveConsentAcceptance,
  shouldBypassConsentGate,
} from "@/lib/consent";

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
}

describe("consent helpers", () => {
  it("detects missing consent on a first-time visit", () => {
    const storage = createMemoryStorage();
    assert.equal(readConsentRecord(storage), null);
    assert.equal(hasValidConsent(storage), false);
  });

  it("persists and validates explicit acceptance for the active policy version", () => {
    const storage = createMemoryStorage();
    const saved = saveConsentAcceptance(storage);

    assert.equal(saved.accepted, true);
    assert.equal(saved.version, LEGAL_POLICY_VERSION);
    assert.equal(hasValidConsent(storage), true);
    assert.equal(hasValidConsent(storage, "2027-01"), false);
  });

  it("rejects corrupted or incomplete storage values gracefully", () => {
    const storage = createMemoryStorage();
    storage.setItem(CONSENT_STORAGE_KEY, "{not-valid-json");
    assert.equal(readConsentRecord(storage), null);
    assert.equal(hasValidConsent(storage), false);

    storage.setItem(CONSENT_STORAGE_KEY, JSON.stringify({ accepted: false, version: "2026-12" }));
    assert.equal(hasValidConsent(storage), false);
  });

  it("clears stored consent cleanly", () => {
    const storage = createMemoryStorage();
    saveConsentAcceptance(storage);
    assert.equal(hasValidConsent(storage), true);

    clearConsentRecord(storage);
    assert.equal(readConsentRecord(storage), null);
    assert.equal(hasValidConsent(storage), false);
  });

  it("bypasses the modal only on legal and support routes so users can read policies first", () => {
    assert.equal(shouldBypassConsentGate("/privacy-policy"), true);
    assert.equal(shouldBypassConsentGate("/terms-and-conditions/"), true);
    assert.equal(shouldBypassConsentGate("/help-center"), true);
    assert.equal(shouldBypassConsentGate("/contact-us"), true);
    assert.equal(shouldBypassConsentGate("/"), false);
    assert.equal(shouldBypassConsentGate("/onboarding"), false);
    assert.equal(shouldBypassConsentGate("/dashboard"), false);
    assert.equal(shouldBypassConsentGate("/dashboard/transactions"), false);
  });
});
