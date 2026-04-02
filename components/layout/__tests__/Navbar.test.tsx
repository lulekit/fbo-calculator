import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Navbar } from "@/components/layout/Navbar";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/"),
}));

describe("Navbar", () => {
  it("renders the FBO logo linking to /", () => {
    render(<Navbar />);
    const logo = screen.getByRole("link", { name: /fbo/i });
    expect(logo).toHaveAttribute("href", "/");
  });

  it("renders all nav items", () => {
    render(<Navbar />);
    expect(screen.getAllByRole("link", { name: /kalkulatory/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /blog/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /o projekcie/i }).length).toBeGreaterThan(0);
  });

  it("hamburger button is present with aria-expanded=false by default", () => {
    render(<Navbar />);
    const btn = screen.getByRole("button", { name: /otwórz menu/i });
    expect(btn).toHaveAttribute("aria-expanded", "false");
  });

  it("clicking hamburger opens mobile menu and updates aria-expanded", async () => {
    render(<Navbar />);
    const btn = screen.getByRole("button", { name: /otwórz menu/i });
    await userEvent.click(btn);
    expect(btn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: /zamknij menu/i })).toBeInTheDocument();
  });

  it("clicking hamburger again closes the mobile menu", async () => {
    render(<Navbar />);
    const btn = screen.getByRole("button", { name: /otwórz menu/i });
    await userEvent.click(btn);
    await userEvent.click(screen.getByRole("button", { name: /zamknij menu/i }));
    expect(screen.getByRole("button", { name: /otwórz menu/i })).toHaveAttribute("aria-expanded", "false");
  });

  it("clicking a link in the mobile menu closes the menu", async () => {
    render(<Navbar />);
    await userEvent.click(screen.getByRole("button", { name: /otwórz menu/i }));
    // mobile menu is open — click a link inside it
    const mobileMenu = document.getElementById("mobile-menu");
    expect(mobileMenu).toBeInTheDocument();
    const mobileLink = mobileMenu!.querySelector("a")!;
    await userEvent.click(mobileLink);
    expect(screen.getByRole("button", { name: /otwórz menu/i })).toHaveAttribute("aria-expanded", "false");
  });
});
