import { describe, it, expect } from "vitest";
import { parseTask } from "./parse.js";

describe("parseTask", () => {
  it("should throw an error for a line with newline characters", () => {
    expect(() => parseTask("todo\n")).toThrow();
  });

  describe("incomplete tasks", () => {
    it("should parse an uppercase priority only when it appears first", () => {
      expect(parseTask("(A) Call Mom")).toEqual({
        complete: false,
        priority: "A",
        description: "Call Mom",
        contexts: [],
        projects: [],
        metadata: {},
      });

      expect(parseTask("Really gotta call Mom (A) @phone")).toEqual({
        complete: false,
        description: "Really gotta call Mom (A) @phone",
        contexts: ["phone"],
        projects: [],
        metadata: {},
      });
    });

    it("should not parse lowercase or unspaced priority-like prefixes", () => {
      expect(parseTask("(b) Get back to the boss")).toMatchObject({
        complete: false,
        description: "(b) Get back to the boss",
      });
      expect(parseTask("(B)->Submit TPS report")).toMatchObject({
        complete: false,
        description: "(B)->Submit TPS report",
      });
    });

    it("should parse a prepended creation date with and without priority", () => {
      expect(parseTask("2011-03-02 Document +TodoTxt task format")).toEqual({
        complete: false,
        prependedDate: new Date(2011, 2, 2),
        description: "Document +TodoTxt task format",
        contexts: [],
        projects: ["TodoTxt"],
        metadata: {},
      });

      expect(parseTask("(A) 2011-03-02 Call Mom")).toEqual({
        complete: false,
        priority: "A",
        prependedDate: new Date(2011, 2, 2),
        description: "Call Mom",
        contexts: [],
        projects: [],
        metadata: {},
      });
    });

    it("should leave non-prepended dates in the description", () => {
      expect(parseTask("(A) Call Mom 2011-03-02")).toEqual({
        complete: false,
        priority: "A",
        description: "Call Mom 2011-03-02",
        contexts: [],
        projects: [],
        metadata: {},
      });
    });

    it("should parse multiple contexts and projects after the prefix", () => {
      expect(parseTask("(A) Call Mom +Family +PeaceLoveAndHappiness @iphone @phone")).toEqual({
        complete: false,
        priority: "A",
        description: "Call Mom +Family +PeaceLoveAndHappiness @iphone @phone",
        contexts: ["iphone", "phone"],
        projects: ["Family", "PeaceLoveAndHappiness"],
        metadata: {},
      });
    });

    it("should require whitespace before contexts and projects", () => {
      expect(parseTask("Email SoAndSo at soandso@example.com")).toEqual({
        complete: false,
        description: "Email SoAndSo at soandso@example.com",
        contexts: [],
        projects: [],
        metadata: {},
      });
      expect(parseTask("Learn how to add 2+2")).toEqual({
        complete: false,
        description: "Learn how to add 2+2",
        contexts: [],
        projects: [],
        metadata: {},
      });
    });

    it("should parse key:value metadata", () => {
      expect(parseTask("Pay taxes due:2010-01-02 pri:A")).toEqual({
        complete: false,
        description: "Pay taxes due:2010-01-02 pri:A",
        contexts: [],
        projects: [],
        metadata: {
          due: "2010-01-02",
          pri: "A",
        },
      });
    });
  });

  describe("complete tasks", () => {
    it("should be completed for a line starting with 'x '", () => {
      const task = parseTask("x 2023-01-01 todo");
      expect(task.complete).toBe(true);
    });

    it("complete tasks should have a completed date", () => {
      const task = parseTask("x 2023-01-01 todo");
      expect(task.complete).toBe(true);
      if (!task.complete) {
        throw new Error("Task is not complete");
      }
      expect(task.completedDate).toEqual(new Date(2023, 0, 1));
    });

    it("should parse completed and prepended dates in order", () => {
      expect(
        parseTask("x 2011-03-02 2011-03-01 Review Tim's pull request +TodoTxtTouch @github"),
      ).toEqual({
        complete: true,
        completedDate: new Date(2011, 2, 2),
        prependedDate: new Date(2011, 2, 1),
        description: "Review Tim's pull request +TodoTxtTouch @github",
        contexts: ["github"],
        projects: ["TodoTxtTouch"],
        metadata: {},
      });
    });

    it("should not complete lines that do not start with lowercase 'x '", () => {
      expect(parseTask("xylophone lesson")).toMatchObject({
        complete: false,
        description: "xylophone lesson",
      });
      expect(parseTask("X 2012-01-01 Make resolutions")).toMatchObject({
        complete: false,
        description: "X 2012-01-01 Make resolutions",
      });
      expect(parseTask("(A) x Find ticket prices")).toMatchObject({
        complete: false,
        priority: "A",
        description: "x Find ticket prices",
      });
    });

    it("should keep lines starting with 'x ' incomplete when they have no completion date", () => {
      expect(parseTask("x Call Mom")).toEqual({
        complete: false,
        description: "x Call Mom",
        contexts: [],
        projects: [],
        metadata: {},
      });
    });
  });

  it("should parse a simple expression", () => {
    expect(parseTask("todo")).toEqual({
      complete: false,
      description: "todo",
      contexts: [],
      projects: [],
      metadata: {},
    });
  });
});
