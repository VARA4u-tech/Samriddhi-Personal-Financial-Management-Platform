import assert from "node:assert/strict";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, it, vi } from "vitest";
import { OPEN_INSTALL_GUIDE_EVENT } from "@/hooks/usePwa";
import HelpCenter from "@/pages/HelpCenter";

function renderHelp() {
  render(
    <MemoryRouter>
      <HelpCenter />
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Help Center", () => {
  it("searches answer text, handles empty results and clears the search", () => {
    renderHelp();
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: " BACKUP  excel " } });
    assert.equal(screen.getByRole("status").textContent, "1 answer");
    fireEvent.click(screen.getByRole("button", { name: /back up my financial records/ }));
    assert.ok(screen.getByText(/Download My Data/));
    fireEvent.change(search, { target: { value: "nonexistent topic" } });
    assert.ok(screen.getByText("No matching questions"));
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    assert.equal(document.activeElement, search);
    assert.ok(screen.getByText("Browse by topic"));
  });

  it("filters by topic and moves keyboard focus to the results without forced motion", () => {
    renderHelp();
    const heading = screen.getByRole("heading", { name: "Frequently asked questions" });
    const scroll = vi.fn();
    heading.scrollIntoView = scroll;
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const topic = screen.getByRole("button", { name: /Budgets & goals/ });
    fireEvent.click(topic);
    assert.equal(topic.getAttribute("aria-pressed"), "true");
    assert.equal(document.activeElement, heading);
    assert.equal(scroll.mock.calls[0]?.[0].behavior, "instant");
    assert.ok(screen.getByText(/set a spending limit/));
    assert.equal(screen.queryByText(/reset my password/), null);
    fireEvent.click(screen.getByText("All topics"));
    assert.ok(screen.getByText(/reset my password/));
  });

  it("opens the install guide from the FAQ and preserves support navigation", () => {
    renderHelp();
    const install = vi.fn();
    window.addEventListener(OPEN_INSTALL_GUIDE_EVENT, install, { once: true });
    fireEvent.click(screen.getByRole("button", { name: /install Samriddhi/ }));
    fireEvent.click(screen.getByRole("button", { name: "Open install guide" }));
    assert.equal(install.mock.calls.length, 1);
    assert.equal(
      screen.getByRole("link", { name: /Contact support/ }).getAttribute("href"),
      "/contact-us",
    );
  });
});
