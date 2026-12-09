// Small text helpers shared by components

// "1 step", "7 steps"
export function plural(count, word) {
  return `${count} ${count === 1 ? word : `${word}s`}`;
}

// Food.com names are all lowercase ("green beans al a side"). Headings
// capitalize them with CSS; this does the same where CSS can't, like the
// breadcrumb, so both match.
export function titleCase(text) {
  return text.replace(/\b\w/g, (letter) => letter.toUpperCase());
}
