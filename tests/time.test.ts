import { describe, expect, test } from "vitest";
import {
  activityStartInstant,
  hasActivityStarted,
  timesOverlap,
} from "@/lib/time";

describe("timesOverlap", () => {
  test("adjacent slots do not overlap", () => {
    expect(timesOverlap("10:00", "11:00", "11:00", "12:00")).toBe(false);
  });

  test("partial overlap is detected", () => {
    expect(timesOverlap("10:00", "11:00", "10:30", "11:30")).toBe(true);
  });

  test("identical slots overlap", () => {
    expect(timesOverlap("10:00", "11:00", "10:00", "11:00")).toBe(true);
  });
});

describe("hasActivityStarted", () => {
  test("activity in the future has not started", () => {
    const now = activityStartInstant("2026-12-21", "09:00");
    expect(hasActivityStarted("2026-12-21", "10:00", now)).toBe(false);
  });

  test("activity at start instant has started", () => {
    const now = activityStartInstant("2026-12-21", "10:00");
    expect(hasActivityStarted("2026-12-21", "10:00", now)).toBe(true);
  });
});
