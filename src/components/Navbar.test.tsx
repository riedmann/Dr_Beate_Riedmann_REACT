import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Navbar from "./Navbar";

describe("Navbar", () => {
  it("opens the mobile menu and smoothly scrolls to the selected section", () => {
    const scrollIntoView = vi.fn();
    const target = document.createElement("section");
    target.id = "contact";
    target.scrollIntoView = scrollIntoView;
    document.body.appendChild(target);

    render(
      <Navbar
        content={{
          title: "Praxis",
          links: [{ label: "Kontakt", href: "contact" }],
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Menü öffnen" }));
    expect(screen.getByRole("list")).toHaveClass("open");

    fireEvent.click(screen.getByRole("link", { name: "Kontakt" }));
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth" });
    expect(screen.getByRole("list")).not.toHaveClass("open");

    target.remove();
  });
});
