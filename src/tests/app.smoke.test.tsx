import { describe, it, expect, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import App from "../App";
import { useQuizStore } from "../store/quiz";

afterEach(() => {
  cleanup();
  useQuizStore.getState().reset();
});

describe("App smoke test", () => {
  it("renders the intro screen with both quiz-length options", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: /Hvor godt kjenner du norsk politikk/i }),
    ).toBeDefined();
    expect(screen.getByText(/Hele testen/i)).toBeDefined();
    expect(screen.getByText(/Kjapp test/i)).toBeDefined();
  });

  it("starts a quiz and shows the first question", () => {
    render(<App />);
    fireEvent.click(screen.getByText(/Kjapp test/i));
    // Progress bar appears once the quiz starts.
    expect(screen.getByRole("progressbar")).toBeDefined();
    expect(screen.getByRole("radiogroup")).toBeDefined();
    expect(screen.getByText(/Bekreft/i)).toBeDefined();
  });
});
