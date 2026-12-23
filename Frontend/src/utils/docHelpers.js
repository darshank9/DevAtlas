/**
 * Pure utility functions for filtering, grouping, and formatting documentation data.
 */

export function normalizeHtmlTagItem(t) {
  return {
    _id: t._id,
    tag: t.Tag || t.tag || "",
    category: t.Category || t.category || "General",
    description: t.Description || t.description || "",
    attributes: t.Attributes || t.attributes || "",
    example: t.Example || t.example || "",
    notes: t.Notes || t.notes || "",
  };
}

export function filterHtmlTags(tags, searchTerm = "", selectedCategory = "All") {
  const query = searchTerm.trim().toLowerCase();
  return (tags || []).filter((raw) => {
    const tag = normalizeHtmlTagItem(raw);
    const matchesSearch =
      !query ||
      tag.tag.toLowerCase().includes(query) ||
      tag.description.toLowerCase().includes(query);
    const matchesCategory = selectedCategory === "All" || tag.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });
}

export function groupHtmlTagsByCategory(tags) {
  return (tags || []).reduce((acc, raw) => {
    const cat = raw.Category || raw.category || "General";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(raw);
    return acc;
  }, {});
}

export function filterCssTopics(topics, searchTerm = "") {
  const query = searchTerm.trim().toLowerCase();
  if (!query) return topics || [];
  return (topics || []).filter((topic) =>
    (topic["Property/Feature"] || topic.property || topic.Topic || "")
      .toLowerCase()
      .includes(query)
  );
}
