import assert from "node:assert/strict";
import { describe, it } from "vitest";
import {
  DISMISS_COOLDOWN_MS,
  getInstallEnvironment,
  getSuggestedInstallTab,
  isBannerSnoozed,
  isIosSafariUserAgent,
} from "@/hooks/usePwa";

const IPHONE_SAFARI_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const IPHONE_CHROME_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0.0.0 Mobile/15E148 Safari/604.1";
const IPHONE_FIREFOX_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/130.0 Mobile/15E148 Safari/605.1.15";
const ANDROID_CHROME_UA =
  "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const MAC_SAFARI_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15";
const DESKTOP_FIREFOX_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:131.0) Gecko/20100101 Firefox/131.0";

describe("isIosSafariUserAgent", () => {
  it("detects iPhone Safari user agents", () => {
    assert.equal(isIosSafariUserAgent(IPHONE_SAFARI_UA, 5), true);
  });

  it("detects iPadOS desktop-mode Safari when touch points exist", () => {
    assert.equal(isIosSafariUserAgent(MAC_SAFARI_UA, 5), true);
    assert.equal(isIosSafariUserAgent(MAC_SAFARI_UA, 0), false);
  });

  it("excludes third-party iOS browsers such as Chrome and Firefox", () => {
    assert.equal(isIosSafariUserAgent(IPHONE_CHROME_UA, 5), false);
    assert.equal(isIosSafariUserAgent(IPHONE_FIREFOX_UA, 5), false);
  });

  it("returns false on Android and desktop Chrome", () => {
    assert.equal(isIosSafariUserAgent(ANDROID_CHROME_UA, 5), false);
  });
});

describe("getInstallEnvironment and getSuggestedInstallTab", () => {
  it("prioritizes installed standalone state", () => {
    const env = getInstallEnvironment(ANDROID_CHROME_UA, 5, true, true);
    assert.equal(env, "installed");
    assert.equal(getSuggestedInstallTab(ANDROID_CHROME_UA, 5, env), "android");
  });

  it("detects chromium prompt readiness and picks android vs desktop tab", () => {
    const androidEnv = getInstallEnvironment(ANDROID_CHROME_UA, 5, true, false);
    assert.equal(androidEnv, "chromium-prompt");
    assert.equal(getSuggestedInstallTab(ANDROID_CHROME_UA, 5, androidEnv), "android");

    const desktopEnv = getInstallEnvironment(DESKTOP_FIREFOX_UA, 0, true, false);
    assert.equal(desktopEnv, "chromium-prompt");
    assert.equal(getSuggestedInstallTab(DESKTOP_FIREFOX_UA, 0, desktopEnv), "desktop");
  });

  it("distinguishes iOS Safari from iOS third-party browsers", () => {
    const safariEnv = getInstallEnvironment(IPHONE_SAFARI_UA, 5, false, false);
    assert.equal(safariEnv, "ios-safari");
    assert.equal(getSuggestedInstallTab(IPHONE_SAFARI_UA, 5, safariEnv), "ios");

    const chromeEnv = getInstallEnvironment(IPHONE_CHROME_UA, 5, false, false);
    assert.equal(chromeEnv, "ios-other-browser");
    assert.equal(getSuggestedInstallTab(IPHONE_CHROME_UA, 5, chromeEnv), "ios");
  });

  it("detects macOS Safari vs desktop fallback browsers", () => {
    const macEnv = getInstallEnvironment(MAC_SAFARI_UA, 0, false, false);
    assert.equal(macEnv, "macos-safari");
    assert.equal(getSuggestedInstallTab(MAC_SAFARI_UA, 0, macEnv), "desktop");

    const ffEnv = getInstallEnvironment(DESKTOP_FIREFOX_UA, 0, false, false);
    assert.equal(ffEnv, "desktop-manual");
    assert.equal(getSuggestedInstallTab(DESKTOP_FIREFOX_UA, 0, ffEnv), "desktop");
  });
});

describe("isBannerSnoozed", () => {
  it("returns true within the 7-day cooldown and false afterward", () => {
    const now = 1_700_000_000_000;
    const recent = String(now - (DISMISS_COOLDOWN_MS - 1_000));
    const expired = String(now - (DISMISS_COOLDOWN_MS + 1_000));

    assert.equal(isBannerSnoozed(null, now), false);
    assert.equal(isBannerSnoozed("invalid", now), false);
    assert.equal(isBannerSnoozed(recent, now), true);
    assert.equal(isBannerSnoozed(expired, now), false);
  });
});
