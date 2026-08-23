import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Contact from "./Contact";

describe("Contact", () => {
  it("renders contact links, opening hours, and an embedded map", () => {
    render(
      <Contact
        content={{
          name: "Frauenzimmer",
          address: "Riedgasse 2",
          city: "6850 Dornbirn",
          phone: "05572-424 054",
          fax: "05572 123",
          email: "hallo@example.at",
          hours: [{ day: "Montag", time: "08:00–12:00" }],
          mapEmbed: "https://maps.example.test/embed",
        }}
      />,
    );

    expect(screen.getByRole("link", { name: "05572-424 054" })).toHaveAttribute(
      "href",
      "tel:05572424054",
    );
    expect(screen.getByRole("link", { name: "hallo@example.at" })).toHaveAttribute(
      "href",
      "mailto:hallo@example.at",
    );
    expect(screen.getByText("Montag")).toBeInTheDocument();
    expect(screen.getByTitle("Standort der Praxis")).toHaveAttribute(
      "src",
      "https://maps.example.test/embed",
    );
  });

  it("uses the address as a map placeholder when no embed URL is supplied", () => {
    render(
      <Contact
        content={{
          name: "Frauenzimmer",
          address: "Riedgasse 2",
          city: "6850 Dornbirn",
          phone: "",
          fax: "",
          email: "",
          hours: [],
          mapEmbed: "",
        }}
      />,
    );

    expect(screen.queryByTitle("Standort der Praxis")).not.toBeInTheDocument();
    expect(screen.getByText("Riedgasse 2")).toBeInTheDocument();
  });
});
