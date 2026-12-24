import { describe, it, expect } from "vitest";

import { PUBLIC_FIELDS, defaultVisibility } from "../src/models/visibility";

describe("Profile Visibility", () => {
    
  it("should contain exactly 8 fields", () => {
    expect(PUBLIC_FIELDS).toHaveLength(8);
  });

  it("should set all visibility fields to false", () => {
    const visibility = defaultVisibility();

    PUBLIC_FIELDS.forEach((field) => {
      expect(visibility[field]).toBe(false);
    });
  });

  it("should create independent visibility objects", () => {
    const first = defaultVisibility();
    const second = defaultVisibility();

    first.name = true;
    expect(second.name).toBe(false);
  });
});
