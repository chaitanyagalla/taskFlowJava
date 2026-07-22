import { describe, expect, it } from "vitest";
import type { BoardResponse, TaskResponse } from "../../core/models/api";
import { moveInBoard } from "./BoardPage";

const task = (id: number, columnId: number, position: number): TaskResponse => ({
  id,
  projectId: 1,
  columnId,
  columnName: columnId === 10 ? "To Do" : "Done",
  title: `Task ${id}`,
  description: null,
  priority: "MEDIUM",
  dueDate: null,
  assignee: null,
  position,
  createdById: 1,
  createdAt: "2026-07-15T00:00:00Z",
  updatedAt: "2026-07-15T00:00:00Z",
});

describe("moveInBoard", () => {
  it("optimistically moves and resequences tasks across columns", () => {
    const board: BoardResponse = {
      id: 1,
      projectId: 1,
      name: "Board",
      columns: [
        { id: 10, name: "To Do", position: 0, tasks: [task(1, 10, 0), task(2, 10, 1)] },
        { id: 20, name: "Done", position: 1, tasks: [task(3, 20, 0)] },
      ],
    };

    const moved = moveInBoard(board, 2, 20, 0);
    expect(moved.columns[0]?.tasks.map((item) => [item.id, item.position])).toEqual([[1, 0]]);
    expect(moved.columns[1]?.tasks.map((item) => [item.id, item.position])).toEqual([[2, 0], [3, 1]]);
    expect(moved.columns[1]?.tasks[0]).toMatchObject({ columnId: 20, columnName: "Done" });
  });
});
