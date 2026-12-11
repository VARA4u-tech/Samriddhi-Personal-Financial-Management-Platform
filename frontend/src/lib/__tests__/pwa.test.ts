import assert from "node:assert/strict";
import { describe, it } from "vitest";
import { isIosSafariUserAgent } from "@/hooks/usePwa";

describe("isIosSafariUserAgent", () => {
  it("detects iPhone Safari user agents", () => {
    const ua =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
    assert.equal(isIosSafariUserAgent(ua, 5), true);
  });

  it("detects iPadOS desktop-mode Safari when touch points exist", () => {
    const ua =
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
    assert.equal(isIosSafariUserAgent(ua, 5), true);
    assert.equal(isIosSafariUserAgent(ua, 0), false);
  });

  it("excludes third-party iOS browsers such as Chrome and Firefox", () => {
    const chromeIos =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0.0.0 Mobile/15E148 Safari/604.1";
    const firefoxIos =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/130.0 Mobile/15E148 Safari/605.1.15";
    assert.equal(isIosSafariUserAgent(chromeIos, 5), false);
    assert.equal(isIosSafariUserAgent(firefoxIos, 5), false);
  });

  it("returns false on Android and desktop Chrome", () => {
    const androidChrome =
      "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
    assert.equal(isIosSafariUserAgent(androidChrome, 5), false);
  });
});
