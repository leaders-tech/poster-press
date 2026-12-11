/*
This file tests the main app routes and the editor's basic controls.
Edit this file when top-level routes or editor controls change.
Copy a test pattern here when you add another route.
*/

import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { App } from "./App";

function renderApp(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe("App routes", () => {
  it("shows the home page with templates to pick", () => {
    renderApp("/");
    expect(screen.getByRole("link", { name: "Start making" })).toHaveAttribute("href", "/make");
    expect(screen.getByRole("button", { name: "Use the Wanted tall template" })).toBeInTheDocument();
  });

  it("opens the chosen template in the editor and updates the poster while typing", async () => {
    renderApp("/make?template=wanted");
    const headline = screen.getByLabelText("Headline");
    expect(headline).toHaveValue("WANTED");
    await userEvent.clear(headline);
    await userEvent.type(headline, "LOST DOG");
    expect(screen.getByTestId("poster")).toHaveTextContent("LOST DOG");
  });

  it("can add and remove an extra text", async () => {
    renderApp("/make?template=concert");
    await userEvent.click(screen.getByRole("button", { name: "+ Add text" }));
    expect(screen.getByTestId("poster")).toHaveTextContent("New text");
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(screen.getByTestId("poster")).not.toHaveTextContent("New text");
  });

  it("adds a shape and changes the poster size", async () => {
    renderApp("/make?template=party");
    await userEvent.click(screen.getByRole("button", { name: "Add star" }));
    expect(screen.getByTestId("poster").querySelectorAll('[data-role="shape"]')).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "Remove shape" }));
    expect(screen.getByTestId("poster").querySelectorAll('[data-role="shape"]')).toHaveLength(0);
    await userEvent.click(screen.getByRole("button", { name: "Size Banner" }));
    expect(screen.getByTestId("poster").style.aspectRatio).toBe("16 / 9");
  });

  it("shows the not found page for unknown addresses", () => {
    renderApp("/no-such-page");
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  });
});
