import { describe, it, expect } from "vitest";
import { describeNoteDraft } from "../index";
import { MAX_NOTE_LENGTH } from "~/lib/notes";

describe("describeNoteDraft", () => {
  it("has nothing to save when there is no note and no draft", () => {
    expect(describeNoteDraft("", "")).toEqual({
      state: "empty",
      canSave: false,
      length: 0,
      maxLength: MAX_NOTE_LENGTH,
    });
  });

  it("treats a whitespace-only draft as empty", () => {
    const draft = describeNoteDraft("", "   \n  ");
    expect(draft.state).toBe("empty");
    expect(draft.canSave).toBe(false);
    expect(draft.length).toBe(0);
  });

  it("can save a new draft", () => {
    const draft = describeNoteDraft("", "Generics are functions for types");
    expect(draft.state).toBe("unsaved");
    expect(draft.canSave).toBe(true);
    expect(draft.length).toBe(32);
  });

  it("has nothing to save when the draft matches the saved note", () => {
    const draft = describeNoteDraft("Remember never", "Remember never");
    expect(draft.state).toBe("saved");
    expect(draft.canSave).toBe(false);
  });

  it("ignores surrounding whitespace when comparing with the saved note", () => {
    expect(
      describeNoteDraft("Remember never", "  Remember never\n").state
    ).toBe("saved");
  });

  it("can save an edit to the saved note", () => {
    const draft = describeNoteDraft(
      "Remember never",
      "Remember never and unknown"
    );
    expect(draft.state).toBe("unsaved");
    expect(draft.canSave).toBe(true);
  });

  it("counts trimmed characters, as the server does", () => {
    expect(describeNoteDraft("", "  abc  ").length).toBe(3);
  });

  it("can save a draft exactly at the limit", () => {
    const draft = describeNoteDraft("", "a".repeat(MAX_NOTE_LENGTH));
    expect(draft.state).toBe("unsaved");
    expect(draft.canSave).toBe(true);
  });

  it("cannot save a draft over the limit", () => {
    const draft = describeNoteDraft("", "a".repeat(MAX_NOTE_LENGTH + 1));
    expect(draft.state).toBe("too-long");
    expect(draft.canSave).toBe(false);
    expect(draft.length).toBe(MAX_NOTE_LENGTH + 1);
  });

  it("does not let trailing whitespace push a draft over the limit", () => {
    const draft = describeNoteDraft("", `${"a".repeat(MAX_NOTE_LENGTH)}   `);
    expect(draft.state).toBe("unsaved");
  });
});
