import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeHtmlTagItem,
  filterHtmlTags,
  groupHtmlTagsByCategory,
  filterCssTopics,
} from "../src/utils/docHelpers.js";

describe("Frontend Documentation Helpers", () => {
  it("normalizes uppercase and lowercase HTML tag fields", () => {
    const item = normalizeHtmlTagItem({
      _id: "1",
      Tag: "<article>",
      Category: "Semantic",
      Description: "Self-contained composition",
    });
    assert.equal(item.tag, "<article>");
    assert.equal(item.category, "Semantic");
    assert.equal(item.description, "Self-contained composition");
  });

  it("filters HTML tags by search query and category", () => {
    const tags = [
      { _id: "1", tag: "<div>", category: "Text content", description: "Generic container" },
      { _id: "2", tag: "<form>", category: "Forms", description: "Input submission form" },
      { _id: "3", tag: "<input>", category: "Forms", description: "Interactive control" },
    ];

    assert.equal(filterHtmlTags(tags, "", "All").length, 3);
    assert.equal(filterHtmlTags(tags, "", "Forms").length, 2);
    assert.equal(filterHtmlTags(tags, "container", "All").length, 1);
    assert.equal(filterHtmlTags(tags, "input", "Forms").length, 2);
  });

  it("groups HTML tags by category", () => {
    const grouped = groupHtmlTagsByCategory([
      { tag: "<div>", category: "Layout" },
      { tag: "<span>", category: "Inline" },
      { tag: "<section>", category: "Layout" },
    ]);
    assert.equal(grouped.Layout.length, 2);
    assert.equal(grouped.Inline.length, 1);
  });

  it("filters CSS topics across legacy and normalized keys", () => {
    const topics = [
      { "Property/Feature": "display", Description: "Box type" },
      { property: "margin", description: "Outer spacing" },
    ];
    assert.equal(filterCssTopics(topics, "disp").length, 1);
    assert.equal(filterCssTopics(topics, "MARG").length, 1);
    assert.equal(filterCssTopics(topics, "").length, 2);
  });
});
