// Puzzle for Day 01: https://adventofcode.com/2026/day/1

/**
 * Main Runner
 * @param {string[]} fileContents The file contents in an array of strings for each line
 * @returns {{part1: *, part2: *}} The puzzle results
 */
export const run = (fileContents) => {
  // Get list of id's as ints
  let ids = fileContents.map((l) => parseInt(l));

  // Get the count of each id
  let counts = new Map();
  ids.forEach((i) => {
    counts.set(i, (counts.has(i) ? counts.get(i) : 0) + 1);
  });

  // Sort the id's by their counts
  let sortedCounts = Array.from(counts).sort((a, b) => b[1] - a[1]); // Sort highest to lowest

  // Part 1
  let part1 = sortedCounts
    .slice(0, 3) // Take top 3
    .reduce((total, i) => total * i[0], 1); // Multiply the id's together

  // Part 2
  let part2 = sortedCounts
    .slice(-3) // Take last 3
    .reduce((total, i) => total * i[0], 1); // Multiply the id's together

  return { part1, part2 };
};
