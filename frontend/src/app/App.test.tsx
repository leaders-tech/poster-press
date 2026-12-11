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
    expect(screen.getByRole("button", { name: "Delete selected" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByTestId("poster").querySelectorAll('[data-role="shape"]')).toHaveLength(0);
    await userEvent.click(screen.getByRole("button", { name: "Size Banner" }));
    expect(screen.getByTestId("poster").style.aspectRatio).toBe("16 / 9");
  });

  it("aligns the selected text and keeps the headline from being deleted", async () => {
    renderApp("/make?template=party");
    await userEvent.click(screen.getByLabelText("Headline"));
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Align left" }));
    const headline = screen.getByTestId("poster").querySelector('[data-role="headline"]') as HTMLElement;
    expect(headline.style.textAlign).toBe("left");
    await userEvent.click(screen.getByRole("button", { name: "✛ Exact center of the poster" }));
    expect(headline.style.left).toBe("50%");
    expect(headline.style.top).toBe("50%");
  });

  it("stretches a shape with the width and height sliders and can change its kind", async () => {
    renderApp("/make?template=party");
    await userEvent.click(screen.getByRole("button", { name: "Add circle" }));
    await userEvent.click(screen.getByRole("button", { name: "Change to arrow" }));
    const shape = screen.getByTestId("poster").querySelector('[data-role="shape"] img') as HTMLImageElement;
    expect(decodeURIComponent(shape.src)).toContain("M4 38");
    expect(screen.getByLabelText("Height")).toBeInTheDocument();
  });

  it("deletes the selected shape with the Delete key", async () => {
    renderApp("/make?template=party");
    await userEvent.click(screen.getByRole("button", { name: "Add heart" }));
    await userEvent.keyboard("{Delete}");
    expect(screen.getByTestId("poster").querySelectorAll('[data-role="shape"]')).toHaveLength(0);
  });

  it("shows the not found page for unknown addresses", () => {
    renderApp("/no-such-page");
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  });
});
