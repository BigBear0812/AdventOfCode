// Puzzle for Day 08: https://adventofcode.com/2026/day/8

/**
 * Main Runner
 * @param {string[]} fileContents The file contents in an array of strings for each line
 * @returns {{part1: *, part2: *}} The puzzle results
 */
export const run = async (fileContents) => {
  // Parse the seed, start and length from the input
  let seed;
  let start;
  let length;
  fileContents.forEach((l) => {
    if (l.startsWith("Seed:")) seed = l.split(": ")[1];
    else if (l.startsWith("Password start:"))
      start = parseInt(l.split(": ")[1]);
    else if (l.startsWith("Password length:"))
      length = parseInt(l.split(": ")[1]);
  });

  const part1 = part1Password(seed, start, length);
  const part2 = part2Password(seed, 100000000000000 + start, length);
  return { part1, part2 };
};

/**
 * Find the password for Part 2 using index back tracking
 * @param {string} seed Password seed
 * @param {number} start Start nth letter
 * @param {number} length Password length
 * @returns {string} The password
 */
const part2Password = (seed, start, length) => {
  // Create a password output, start index for the password,
  // end index to exclude for the password,
  // and the last index value of the seed input
  let password = "";
  let startIndex = start - 1;
  let endIndex = startIndex + length;
  let lastSeedIndex = seed.length - 1;

  // Continue finding the letters for the password one index
  // at a time until the entire password is complete
  for (
    let passwordIndex = startIndex;
    passwordIndex < endIndex;
    passwordIndex++
  ) {
    // Get the initial index of the password
    let position = passwordIndex;
    // Continue back tracking until the index in in the
    // range of indexes for the seed value
    while (position > lastSeedIndex) {
      // The length of the computed section of the password string
      let computedLength = position - seed.length;
      // This calculates the triangular root to find the current step. This equation comes from
      // https://en.wikipedia.org/wiki/Triangular_number#Triangular_roots_and_tests_for_triangular_numbers
      let step = Math.floor((-1 + Math.sqrt(1 + 8 * computedLength)) / 2);
      // Find the offset position by subtracting the current step's full triangular value from the computed length
      let offset = computedLength - (step * (step + 1)) / 2;
      // Get the final position after this step by getting 2 times the step count minus the offset
      position = 2 * step - offset;
    }
    // Add the character at this position in the seed to the password
    password += seed[position];
  }
  return password;
};

/**
 * Find the password for Part 1 using naive string building
 * @param {string} seed Password seed
 * @param {number} start Start nth letter
 * @param {number} length Password length
 * @returns {string} The password
 */
const part1Password = (seed, start, length) => {
  // Start with the seed as an array and the min length to compute out to
  let password = seed.split("");
  const minLength = start + length;

  // Continue running through steps until the password string is long enough
  for (let step = 1; password.length < minLength; step++) {
    // Get the start and end index to extend the password string
    const startIndex = step - 1;
    const endIndex = startIndex + step;
    password = password.concat(password.slice(startIndex, endIndex).reverse());
  }

  //Find the password from the password string
  const startIndex = start - 1;
  const endIndex = startIndex + length;
  return password.slice(startIndex, endIndex).join("");
};
