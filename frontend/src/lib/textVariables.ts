/**
 * Utilities for the Text node's variable feature (assessment Part 3).
 *
 * Users can reference variables inside a text field using double curly
 * brackets, e.g. `Hello {{ name }}, welcome to {{ company }}`. Each valid
 * JavaScript identifier becomes an input Handle on the left of the node.
 */

// {{ identifier }} where identifier is a valid JS variable name.
// Allows surrounding whitespace inside the braces.
const VARIABLE_RE = /\{\{\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*\}\}/g

/**
 * Extract the unique, valid variable names from a template string, preserving
 * first-seen order. Invalid tokens (e.g. `{{ 1abc }}`, `{{ a b }}`) simply
 * don't match the identifier pattern and are ignored.
 */
export function extractVariables(text: string): string[] {
  if (!text) return []
  const seen = new Set<string>()
  for (const match of text.matchAll(VARIABLE_RE)) {
    seen.add(match[1])
  }
  return [...seen]
}
