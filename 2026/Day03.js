// Puzzle for Day 03: https://adventofcode.com/2026/day/3

/**
 * Main Runner
 * @param {string[]} fileContents The file contents in an array of strings for each line
 * @returns {{part1: *, part2: *}} The puzzle results
 */
export const run = (fileContents) => {
  // Parse input
  const positions = new Set();
  const grid = fileContents.map((l) => l.split(""));
  const maxY = grid.length;
  const maxX = grid[0].length;

  // Add the location of every tree to the positions set
  for (let y = 0; y < fileContents.length; y++) {
    for (let x = 0; x < fileContents[y].length; x++) {
      if (grid[y][x] === "#") positions.add(getCoord(y, x));
    }
  }
  const data = {
    positions,
    maxY,
    maxX,
  };

  const part1 = solver(data);

  const part2 = solver(data, true);

  return { part1, part2 };
};

/**
 * Solve the puzzle
 * @param {{positions: Set<string>, maxY: number, maxX: number}} data Input data
 * @param {boolean} part2 True if part 2 defaults to false
 * @returns {number} Number of squares found
 */
const solver = (data, part2 = false) => {
  let squaresFound = 0;
  // Search each position for a tree
  for (let y = 0; y < data.maxY; y++) {
    for (let x = 0; x < data.maxX; x++) {
      // If tree found search down for bottom left corner
      if (data.positions.has(getCoord(y, x))) {
        // Start by looking out a distance from the potential top right corner
        for (let d = 1; d < data.maxY; d++) {
          // Part 2
          if (part2) {
            // Distance in each direction to look to account for rotation
            let dy = d;
            let dx = 0;
            // Continue while there is still some distance to move in the y direction
            while (dy > 0) {
              // Check for other three corners accounting for rotation
              if (
                checkOtherCorners(
                  { y: y + dy, x: x - dx },
                  { y: y + dx, x: x + dy },
                  { y: y + dy + dx, x: x + dy - dx },
                  data,
                )
              )
                squaresFound++;
              // Shift the distance to look back and up one coordinate
              dy--;
              dx--;
            }
          }
          // Part 1
          else {
            // Check for each of the corners in a grid along straight up and down lines
            if (
              checkOtherCorners(
                { y: y + d, x },
                { y, x: x + d },
                { y: y + d, x: x + d },
                data,
              )
            )
              squaresFound++;
          }
        }
      }
    }
  }

  return squaresFound;
};

/**
 * Check if the other three corners all exist in the data set
 * @param {{y: number, x: number}}} bottomLeft Bottom left corner coordinates
 * @param {{y: number, x: number}} topRight Top right corner coordinates
 * @param {{y: number, x: number}}`} bottomRight Bottom right corner coordinates
 * @param {{positions: Set<string>, maxY: number, maxX: number}} data Input data
 * @returns {boolean} True if all three corners are found in the positions data set
 */
const checkOtherCorners = (bottomLeft, topRight, bottomRight, data) => {
  // If potential bottom left corner found
  if (
    inBounds(bottomLeft, data) &&
    data.positions.has(getCoord(bottomLeft.y, bottomLeft.x))
  ) {
    // If potential top right corner found
    if (
      inBounds(topRight, data) &&
      data.positions.has(getCoord(topRight.y, topRight.x))
    ) {
      // If bottom right corner found
      if (
        inBounds(bottomRight, data) &&
        data.positions.has(getCoord(bottomRight.y, bottomRight.x))
      ) {
        return true;
      }
    }
  }
  return false;
};

/**
 * Check if the given coordinates are inbounds of the map
 * @param {{y: number, x: number}}} Coordinates
 * @param {{positions: Set<string>, maxY: number, maxX: number}} data Input data
 * @returns {boolean} True if the coordinates are in bounds
 */
const inBounds = (coordinates, data) => {
  return (
    coordinates.y >= 0 &&
    coordinates.y < data.maxY &&
    coordinates.x >= 0 &&
    coordinates.x < data.maxX
  );
};

/**
 * Get the coordinate string
 * @param {number} y Y coordinate
 * @param {number} x X coordinate
 * @returns {string} Coordinate string
 */
const getCoord = (y, x) => {
  return `${y},${x}`;
};
