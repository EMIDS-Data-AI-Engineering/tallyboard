// @vitest-environment happy-dom
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  DEFAULT_GAME_NAME,
  defaultGameSetup,
  FIXED_NOW,
  GENERATED_GAME_ID,
  recordingGameStore,
  renderAt,
} from "../../tests/support/routing";

afterEach(cleanup);

const CREATE_PATH = "/games/new";
const MAX_NAME_LENGTH = 60;

function nameInput() {
  return screen.getByRole("textbox") as HTMLInputElement;
}

function typeName(value: string) {
  fireEvent.change(nameInput(), { target: { value } });
}

function submit() {
  fireEvent.click(screen.getByRole("button", { name: /Create & add players/ }));
}

async function renderWithRecordingStore() {
  const setup = defaultGameSetup();
  const store = recordingGameStore();
  const view = await renderAt(CREATE_PATH, [], { ...setup, store });
  return { ...view, saved: store.saved };
}

async function renderWithRejectingStore() {
  const store = { save: async () => Promise.reject(new Error("local-write-failed")) };
  return renderAt(CREATE_PATH, [], { ...defaultGameSetup(), store });
}

describe("Create New Game: session name", () => {
  it("stores a new session with the submitted, trimmed name", async () => {
    const { saved } = await renderWithRecordingStore();

    typeName("  Friday Rummy  ");
    submit();

    await waitFor(() => expect(saved).toHaveLength(1));
    expect(saved[0]).toMatchObject({ id: GENERATED_GAME_ID, name: "Friday Rummy" });
  });

  it("stamps the session with the clock's time", async () => {
    const { saved } = await renderWithRecordingStore();

    submit();

    await waitFor(() => expect(saved).toHaveLength(1));
    expect(saved[0]).toMatchObject({ createdAt: FIXED_NOW.toISOString() });
  });

  it("stores the default name when submitted blank", async () => {
    const { saved } = await renderWithRecordingStore();

    submit();

    await waitFor(() => expect(saved).toHaveLength(1));
    expect(saved[0]).toMatchObject({ name: DEFAULT_GAME_NAME });
  });

  it("stores the default name when the name is only whitespace", async () => {
    const { saved } = await renderWithRecordingStore();

    typeName("   ");
    submit();

    await waitFor(() => expect(saved).toHaveLength(1));
    expect(saved[0]).toMatchObject({ name: DEFAULT_GAME_NAME });
  });

  it("refuses a name longer than 60 characters, shows an alert and stores nothing", async () => {
    const { saved, router } = await renderWithRecordingStore();

    typeName("a".repeat(MAX_NAME_LENGTH + 1));
    submit();

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(saved).toEqual([]);
    expect(router.state.location.pathname).toBe(CREATE_PATH);
  });

  it("links the error alert to the name input", async () => {
    await renderWithRecordingStore();

    typeName("a".repeat(MAX_NAME_LENGTH + 1));
    submit();

    const alert = await screen.findByRole("alert");
    expect(nameInput().getAttribute("aria-describedby")?.split(" ")).toContain(alert.id);
  });
});

describe("Create New Game: redirect", () => {
  it("navigates to the Add Players path of the new session", async () => {
    const { router } = await renderWithRecordingStore();

    submit();

    await waitFor(() =>
      expect(router.state.location.pathname).toBe(`/games/${GENERATED_GAME_ID}/players`),
    );
  });

  it("stays on the screen with an alert when the store rejects", async () => {
    const { router } = await renderWithRejectingStore();

    submit();

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(router.state.location.pathname).toBe(CREATE_PATH);
  });
});

describe("Create New Game: initial focus", () => {
  it("focuses the session name input on load", async () => {
    await renderAt(CREATE_PATH);

    expect(document.activeElement).toBe(nameInput());
  });
});

describe("Create New Game: accessibility", () => {
  it("has no axe violations in the error state", async () => {
    const { axe } = await import("jest-axe");
    const { container } = await renderWithRejectingStore();
    submit();
    await screen.findByRole("alert");

    expect((await axe(container)).violations).toEqual([]);
  });
});
