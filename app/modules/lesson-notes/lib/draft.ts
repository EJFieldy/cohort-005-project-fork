import { MAX_NOTE_LENGTH } from "~/lib/notes";

export type NoteDraftState = "empty" | "saved" | "unsaved" | "too-long";

export type NoteDraft = {
  state: NoteDraftState;
  canSave: boolean;
  /** Characters that count toward the limit: the server trims before it checks. */
  length: number;
  maxLength: number;
};

export function describeDraft(savedBody: string, draft: string): NoteDraft {
  const trimmed = draft.trim();
  const state = draftState(savedBody, trimmed);
  return {
    state,
    canSave: state === "unsaved",
    length: trimmed.length,
    maxLength: MAX_NOTE_LENGTH,
  };
}

function draftState(savedBody: string, trimmed: string): NoteDraftState {
  if (trimmed.length > MAX_NOTE_LENGTH) return "too-long";
  if (trimmed.length === 0) return "empty";
  if (trimmed === savedBody) return "saved";
  return "unsaved";
}
