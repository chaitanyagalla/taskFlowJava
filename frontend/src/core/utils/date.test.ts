import { describe, expect, it, vi } from "vitest";
import { formatDate, isOverdue } from "./date";

describe("date helpers", () => {
  it("uses readable relative dates within seven days", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-15T10:00:00"));
    expect(formatDate("2026-07-16")).toBe("Tomorrow");
    expect(formatDate("2026-07-12")).toBe("3 days ago");
    vi.useRealTimers();
  });

  it("detects overdue dates", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-15T10:00:00"));
    expect(isOverdue("2026-07-14")).toBe(true);
    expect(isOverdue("2026-07-16")).toBe(false);
    vi.useRealTimers();
  });
});
