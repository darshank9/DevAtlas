import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeHtmlTag,
  normalizeCssBasic,
  normalizeCssFlexbox,
} from "../src/utils/adminHelpers.js";

describe("Admin Normalization Helpers", () => {
  it("normalizes HTML tag records", () => {
    const out = normalizeHtmlTag({
      _id: "abc",
      Tag: "<nav>",
      Category: "Semantic",
      Description: "Navigation links",
      Attributes: "class, id",
      Example: "<nav></nav>",
    });
    assert.deepEqual(out, {
      _id: "abc",
      tag: "<nav>",
      category: "Semantic",
      description: "Navigation links",
      attributes: "class, id",
      example: "<nav></nav>",
    });
  });

  it("normalizes CSS Basics records", () => {
    const out = normalizeCssBasic({
      _id: "css1",
      "Property/Feature": "color",
      Description: "Text color",
      Syntax: "color: <color>;",
      Example: "p { color: red; }",
      Default: "canvastext",
      "Applies To": "all elements",
      Inherited: "yes",
      Difficulty: "Beginner",
    });
    assert.equal(out.property, "color");
    assert.equal(out.defaultValue, "canvastext");
    assert.equal(out.appliesTo, "all elements");
  });

  it("normalizes CSS Flexbox records", () => {
    const out = normalizeCssFlexbox({
      _id: "flex1",
      Name: "flex-wrap",
      Description: "Controls wrapping",
      Notes: "Default is nowrap",
    });
    assert.equal(out.property, "flex-wrap");
    assert.equal(out.notes, "Default is nowrap");
  });
});
