// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Announce, AnnouncerProvider } from "./Announcer";

afterEach(cleanup);

const region = () => screen.getByRole("status");

function Screen({ initialMessage }: { initialMessage: string | null }) {
  const [message, setMessage] = useState(initialMessage);
  return (
    <>
      <button onClick={() => setMessage("Saved")}>save</button>
      <button onClick={() => setMessage(null)}>close</button>
      <Announce message={message} />
    </>
  );
}

describe("Announcer", () => {
  it("keeps one empty polite region mounted before anything is announced", () => {
    render(<AnnouncerProvider><Screen initialMessage={null} /></AnnouncerProvider>);

    expect(region().textContent).toBe("");
    expect(region().getAttribute("aria-live")).toBe("polite");
  });

  it("fills the region when a screen announces, and empties it when the message goes away", () => {
    const { getByText } = render(<AnnouncerProvider><Screen initialMessage={null} /></AnnouncerProvider>);
    const before = region();

    fireEvent.click(getByText("save"));
    expect(region().textContent).toBe("Saved");
    fireEvent.click(getByText("close"));

    expect(region()).toBe(before);
    expect(region().textContent).toBe("");
  });

  it("renders its own region when no provider exists, so the message is never dropped", () => {
    render(<Screen initialMessage="Hello" />);

    expect(region().textContent).toBe("Hello");
  });
});
