// Puzzle for Day 04: https://adventofcode.com/2026/day/4

/**
 * Main Runner
 * @param {string[]} fileContents The file contents in an array of strings for each line
 * @returns {{part1: *, part2: *}} The puzzle results
 */
export const run = (fileContents) => {
  // Get all of the barcode from the input
  let barcodes = fileContents.map((l) => l.split(""));
  // Get the total of all barcode costs
  let part1 = barcodes.reduce(
    (total, barcode) => total + calcMinCost(barcode),
    0,
  );

  // Make giant barcode
  let barcode2 = barcodes.reduce(
    (output, barcode) => output.concat(barcode),
    [],
  );
  // Get the total for the giant barcode
  let part2 = calcMinCost(barcode2);

  return { part1, part2 };
};

/**
 * Calculate the minimum cost to print the barcode
 * @param {string[]} barcode The barcode
 * @returns {number} The minimum cost
 */
const calcMinCost = (barcode) => {
  // Get the length as the assumed starting cost
  let minCost = barcode.length;
  // Increasing ly slice larger and larger sections of sub-barcodes to check against the main barcode
  for (let x = 1; x < barcode.length; x++) {
    // Get the sub-barcode
    let subCode = barcode.slice(0, x);

    // Assume the it is valid and compare checking each value
    let valid = true;
    for (let y = 0; y < barcode.length && valid; y++) {
      // Get the position of the value to check against the sub-barcode
      let subCodePos = y % x;
      // If the sub-barcode has a wildcard here and the barcode does not
      // then replace it with the barcode's definite value
      if (subCode[subCodePos] === "?" && barcode[y] != "?") {
        subCode[subCodePos] = barcode[y];
      }
      // If there is a mismatch then this length does not work
      else if (
        barcode[y] != "?" &&
        subCode[subCodePos] != "?" &&
        barcode[y] != subCode[subCodePos]
      ) {
        valid = false;
      }
    }
    // If a length has been found break out and return it
    if (valid) {
      minCost = x;
      break;
    }
  }
  return minCost;
};
