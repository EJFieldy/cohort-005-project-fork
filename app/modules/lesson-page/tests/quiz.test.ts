import { beforeEach, describe, expect, it, vi } from "vitest";
import * as schema from "~/db/schema";
import { createTestDb, seedBaseData, type TestDb } from "~/test/setup";

// lesson-page reads through the app's shared `db`; point it at an in-memory
// database for each test.
let testDb: TestDb;
vi.mock("~/db", () => ({
  get db() {
    return testDb;
  },
}));

const { getLessonQuiz } = await import("../quiz.server");

// Nothing in lesson-page writes lessons or quizzes, so rows go in directly.
function addLessonWithQuiz(courseId: number, position: number) {
  const mod = testDb
    .insert(schema.modules)
    .values({ courseId, title: `Module ${position}`, position })
    .returning()
    .get();
  const lesson = testDb
    .insert(schema.lessons)
    .values({ moduleId: mod.id, title: `Lesson ${position}`, position })
    .returning()
    .get();
  const quiz = testDb
    .insert(schema.quizzes)
    .values({ lessonId: lesson.id, title: "Quiz", passingScore: 0.7 })
    .returning()
    .get();
  return { lesson, quiz };
}

describe("getLessonQuiz", () => {
  let courseId: number;

  beforeEach(() => {
    testDb = createTestDb();
    courseId = seedBaseData(testDb).course.id;
  });

  it("returns the quiz when it belongs to the lesson", () => {
    const { lesson, quiz } = addLessonWithQuiz(courseId, 1);

    expect(getLessonQuiz(quiz.id, lesson.id)).toEqual(quiz);
  });

  it("returns nothing for a quiz from another lesson", () => {
    const { lesson } = addLessonWithQuiz(courseId, 1);
    const { quiz: otherQuiz } = addLessonWithQuiz(courseId, 2);

    expect(getLessonQuiz(otherQuiz.id, lesson.id)).toBeUndefined();
  });
});
