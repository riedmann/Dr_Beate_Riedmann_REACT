import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Hero from "./Hero";

const slides = [
  {
    id: "one",
    title: "Willkommen",
    maintext: "Ihre Praxis",
    subtext: "In Dornbirn",
    image: "/one.jpg",
    dark: false,
  },
  {
    id: "two",
    title: "Zweite Folie",
    maintext: "Weitere Informationen",
    subtext: "Für Sie",
    image: "/two.jpg",
    dark: true,
  },
];

describe("Hero", () => {
  it("renders a fallback title without slides", () => {
    render(<Hero slides={[]} />);

    expect(
      screen.getByRole("heading", { name: "Frauenzimmer Dornbirn" }),
    ).toBeInTheDocument();
  });

  it("switches slides when a navigation dot is clicked", () => {
    render(<Hero slides={slides} />);

    expect(screen.getByText("Willkommen")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Slide 2" }));

    expect(screen.getByText("Zweite Folie")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Slide 2" })).toHaveClass(
      "active",
    );
  });

  it("shows an active notice instead of slide text", () => {
    render(<Hero slides={slides} notice="Heute geschlossen" noticeActive />);

    expect(screen.getByText("Heute geschlossen")).toBeInTheDocument();
    expect(screen.queryByText("Willkommen")).not.toBeInTheDocument();
  });
});
