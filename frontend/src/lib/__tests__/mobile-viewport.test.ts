import assert from "node:assert/strict";
import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, it, vi } from "vitest";
import { useVisualViewport } from "@/hooks/useVisualViewport";

function viewportForTest() {
  const viewport = Object.assign(new EventTarget(), { height: 800, offsetTop: 0, scale: 1 });
  vi.stubGlobal("innerHeight", 800);
  vi.stubGlobal("visualViewport", viewport);
  return viewport;
}

function visibleArea() {
  const style = document.documentElement.style;
  return [style.getPropertyValue("--visible-height"), style.getPropertyValue("--visible-top")];
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Mobile dialog viewport", () => {
  it("follows keyboard resize and panning, then returns sizing to CSS", () => {
    const viewport = viewportForTest();
    renderHook(useVisualViewport);
    assert.deepEqual(visibleArea(), ["", ""]);

    viewport.height = 380;
    viewport.dispatchEvent(new Event("resize"));
    assert.deepEqual(visibleArea(), ["380px", "0px"]);
    viewport.offsetTop = 115;
    viewport.dispatchEvent(new Event("scroll"));
    assert.deepEqual(visibleArea(), ["380px", "115px"]);

    // A browser that resizes the layout viewport already accounts for the keyboard.
    vi.stubGlobal("innerHeight", 380);
    window.dispatchEvent(new Event("resize"));
    assert.deepEqual(visibleArea(), ["", ""]);
  });

  it("leaves pinch zoom alone and removes listeners and sizing on unmount", () => {
    const viewport = viewportForTest();
    viewport.height = 320;
    viewport.offsetTop = -4;
    const { unmount } = renderHook(useVisualViewport);
    assert.deepEqual(visibleArea(), ["320px", "0px"]);
    viewport.scale = 2;
    viewport.dispatchEvent(new Event("resize"));
    assert.deepEqual(visibleArea(), ["", ""]);
    viewport.scale = 1;
    viewport.dispatchEvent(new Event("resize"));
    unmount();
    viewport.dispatchEvent(new Event("scroll"));
    assert.deepEqual(visibleArea(), ["", ""]);
  });

  it("uses CSS fallbacks when the Visual Viewport API is unavailable", () => {
    vi.stubGlobal("visualViewport", undefined);
    renderHook(useVisualViewport);
    assert.deepEqual(visibleArea(), ["", ""]);
  });
});
