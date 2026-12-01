// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DuplicatePlayerNameError } from "../gameSetup/sessionRoster";
import { InvalidPlayerNameError } from "../playerRegistry/playerName";
import RenamePlayerForm from "./RenamePlayerForm";

afterEach(cleanup);

const typeName = (value: string) => fireEvent.change(screen.getByRole("textbox"), { target: { value } });

describe("RenamePlayerForm", () => {
  it("submits the typed name", () => {
    const onRename = vi.fn();
    render(<RenamePlayerForm currentName="Sofa" onRename={onRename} onCancel={() => undefined} />);

    typeName("Sofia");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(onRename).toHaveBeenCalledWith("Sofia");
  });

  it("cancels without renaming", () => {
    const onRename = vi.fn();
    const onCancel = vi.fn();
    render(<RenamePlayerForm currentName="Sofa" onRename={onRename} onCancel={onCancel} />);

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onCancel).toHaveBeenCalled();
    expect(onRename).not.toHaveBeenCalled();
  });

  it.each([new InvalidPlayerNameError(), new DuplicatePlayerNameError("Sofia")])(
    "announces %s as an alert",
    (failure) => {
      const onRename = () => {
        throw failure;
      };
      render(<RenamePlayerForm currentName="Sofa" onRename={onRename} onCancel={() => undefined} />);

      fireEvent.click(screen.getByRole("button", { name: "Save" }));

      expect(screen.getByRole("alert").textContent).toBe(failure.message);
    },
  );

  it("has no axe violations while editing", async () => {
    const { container } = render(<RenamePlayerForm currentName="Sofa" onRename={() => undefined} onCancel={() => undefined} />);

    expect((await axe(container)).violations).toEqual([]);
  });
});
