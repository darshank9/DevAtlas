/**
 * Normalization helpers for Admin CMS pages.
 */

export function normalizeHtmlTag(t) {
  return {
    _id: t._id,
    tag: t.tag || t.Tag || "",
    category: t.category || t.Category || "",
    description: t.description || t.Description || "",
    attributes: t.attributes || t.Attributes || "",
    example: t.example || t.Example || "",
  };
}

export function normalizeCssBasic(t) {
  return {
    _id: t._id,
    property: t.property || t["Property/Feature"] || "",
    description: t.description || t.Description || "",
    syntax: t.syntax || t.Syntax || "",
    example: t.example || t.Example || "",
    defaultValue: t.defaultValue || t.Default || "",
    appliesTo: t.appliesTo || t["Applies To"] || "",
    inherited: t.inherited || t.Inherited || "",
    difficulty: t.difficulty || t.Difficulty || "",
  };
}

export function normalizeCssFlexbox(t) {
  return {
    _id: t._id,
    property: t.property || t["Property/Feature"] || t.name || t.Name || "",
    description: t.description || t.Description || "",
    syntax: t.syntax || t.Syntax || "",
    example: t.example || t.Example || "",
    defaultValue: t.defaultValue || t.Default || "",
    notes: t.notes || t.Notes || "",
  };
}
