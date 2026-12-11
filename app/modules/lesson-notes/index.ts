import { describeDraft as describe, type NoteDraft } from "./lib/draft";

export type { NoteDraft, NoteDraftState } from "./lib/draft";

/**
 * Where a Student's note editor stands against the note last saved: whether
 * there is anything to save, and how close the draft is to the length limit.
 * `savedBody` is the note as stored, which the server has already trimmed;
 * pass "" when the Student has no note for the lesson yet.
 */
export function describeNoteDraft(savedBody: string, draft: string): NoteDraft {
  return describe(savedBody, draft);
}
