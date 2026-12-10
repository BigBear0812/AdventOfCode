// Puzzle for Day 09: https://adventofcode.com/2026/day/9

/**
 * Main Runner
 * @param {string[]} fileContents The file contents in an array of strings for each line
 * @returns {{part1: *, part2: *}} The puzzle results
 */
export const run = async (fileContents) => {
  let points = new Map();
  let yMax = fileContents.length;
  let xMax = fileContents[0].length;
  fileContents.forEach((row, y) => {
    row.split("").forEach((point, x) => {
      points.set(ptKey(y, x), point);
    });
  });

  buildKnownBoard(points, yMax, xMax);

  let part1 = calcPrintTime(points, yMax, xMax);

  buildKnownBoard(points, yMax, xMax, true);

  let part2 = calcPrintTime(points, yMax, xMax);

  return { part1, part2 };
};

/**
 * Calculate the time it will take to print the current board
 * @param {Map<string, string>} points The point values stored by location key
 * @param {number} yMax The length for y
 * @param {number} xMax The length for x
 * @returns {number} The total print time
 */
const calcPrintTime = (points, yMax, xMax) => {
  // Track, the total
  let total = 0;
  // Check every location
  for (let y = 0; y < yMax; y++) {
    for (let x = 0; x < xMax; x++) {
      // Get the point info
      let point = points.get(ptKey(y, x));

      // Skip empty or blocked locations
      if (point === "." || point === "#") continue;

      // Calculate the multiplier
      let multiplier = 1 + y + x * 1000;
      // Get the total for this point and add it to total
      switch (point) {
        case "|":
          total += multiplier * 2;
          break;
        case "-":
          total += multiplier * 3;
          break;
        case "F":
          total += multiplier * 5;
          break;
        case "7":
          total += multiplier * 7;
          break;
        case "L":
          total += multiplier * 11;
          break;
        case "J":
          total += multiplier * 13;
          break;
      }
    }
  }
  return total;
};

/**
 * Back track the circuit to find the free space at the end of it.
 * @param {Map<string, string>} points The point values stored by location key
 * @param {{y: number, x: number}} start The starting location to begin tracking
 * @param {{y: number, x: number}} comingFrom The empty space that the start was adjacent to
 * @returns {{y: number, x: number}} The location of the free space at the end of the circuit segment
 */
const backtrackToEnd = (points, start, comingFrom) => {
  // Keep track of locations beginning with start
  let queue = [];
  queue.push(start);
  // Keep track of visited locations
  let visited = new Set();
  visited.add(ptKey(comingFrom.y, comingFrom.x));

  // Continue while there are still more points to examine
  while (queue.length > 0) {
    // Get current location
    let { y, x } = queue.pop();
    let key = ptKey(y, x);
    // Add it to visited
    visited.add(key);

    let point = points.get(key);

    // Get new direction
    if (point !== ".") {
      // Find the next possible locations to go
      let nextPossible = [];
      if (point === "L") {
        nextPossible.push({ key: ptKey(y - 1, x), y: y - 1, x });
        nextPossible.push({ key: ptKey(y, x + 1), y, x: x + 1 });
      } else if (point === "J") {
        nextPossible.push({ key: ptKey(y - 1, x), y: y - 1, x });
        nextPossible.push({ key: ptKey(y, x - 1), y, x: x - 1 });
      } else if (point === "F") {
        nextPossible.push({ key: ptKey(y + 1, x), y: y + 1, x });
        nextPossible.push({ key: ptKey(y, x + 1), y, x: x + 1 });
      } else if (point === "7") {
        nextPossible.push({ key: ptKey(y + 1, x), y: y + 1, x });
        nextPossible.push({ key: ptKey(y, x - 1), y, x: x - 1 });
      } else if (point === "|") {
        nextPossible.push({ key: ptKey(y - 1, x), y: y - 1, x });
        nextPossible.push({ key: ptKey(y + 1, x), y: y + 1, x });
      } else if (point === "-") {
        nextPossible.push({ key: ptKey(y, x - 1), y, x: x - 1 });
        nextPossible.push({ key: ptKey(y, x + 1), y, x: x + 1 });
      }
      // Get the next location by eliminating visited ones
      let nextLocation = nextPossible.filter((n) => !visited.has(n.key))[0];

      // Add the next location to the queue
      if (nextLocation) {
        queue.push({
          y: nextLocation.y,
          x: nextLocation.x,
        });
      }
    }
    // Otherwise we have found the end so return it
    else {
      return { y, x };
    }
  }
};

/**
 *
 * @param {Map<string, string>} points The point values stored by location key
 * @param {number} yMax The length for y
 * @param {number} xMax The length for x
 * @param {boolean} part2 True if this is using part 2 rules
 */
const buildKnownBoard = (points, yMax, xMax, part2 = false) => {
  // Keep track if there have been changes made on each round
  let changesMade;
  do {
    // Assume none have been made this round
    changesMade = false;
    // Check each location
    for (let y = 0; y < yMax; y++) {
      for (let x = 0; x < xMax; x++) {
        // Get the info for the current point
        let key = ptKey(y, x);
        let point = points.get(key);

        // If this is already filled in then skip it
        if (point !== ".") continue;

        // Get the key for each adjacent location
        let topKey = ptKey(y - 1, x);
        let rightKey = ptKey(y, x + 1);
        let bottomKey = ptKey(y + 1, x);
        let leftKey = ptKey(y, x - 1);

        // Get the point type for each adjacent location. It
        // will be connect, open, or blocked
        let top = pointConnectionType(points.get(topKey), "top");
        let right = pointConnectionType(points.get(rightKey), "right");
        let bottom = pointConnectionType(points.get(bottomKey), "bottom");
        let left = pointConnectionType(points.get(leftKey), "left");

        // If using part 2 rules
        if (part2) {
          // Check for a specific condition where there is one connection and 2
          // possible free spaces for it to connect through to
          let neighbors = [
            { type: top, key: topKey },
            { type: right, key: rightKey },
            { type: bottom, key: bottomKey },
            { type: left, key: leftKey },
          ];

          let neighborsCount = neighbors.reduce(
            (output, current) => {
              if (current.type === "connect") output.connect++;
              else if (current.type === "open") output.open++;
              else if (current.type === "blocked") output.blocked++;
              return output;
            },
            { connect: 0, open: 0, blocked: 0 },
          );

          // If this special condition exists
          if (
            neighborsCount.connect === 1 &&
            neighborsCount.open === 2 &&
            neighborsCount.blocked === 1
          ) {
            // Find the connection point and back track the circuit
            // segment to the end and get the free space that would
            // connect to that end.
            let end;
            if (top === "connect") {
              end = backtrackToEnd(points, { y: y - 1, x }, { y, x });
            } else if (right === "connect") {
              end = backtrackToEnd(points, { y, x: x + 1 }, { y, x });
            } else if (bottom === "connect") {
              end = backtrackToEnd(points, { y: y + 1, x }, { y, x });
            } else if (left === "connect") {
              end = backtrackToEnd(points, { y, x: x - 1 }, { y, x });
            }

            // Get the key for this end and see if any of the adjacent
            // spaces match this. If so we will pretend they are
            // blocked to avoid closed loops that do not connect to
            // the rest of the circuit.
            let endKey = ptKey(end.y, end.x);

            if (topKey === endKey) {
              top = "blocked";
            } else if (rightKey === endKey) {
              right = "blocked";
            } else if (bottomKey === endKey) {
              bottom = "blocked";
            } else if (leftKey === endKey) {
              left = "blocked";
            }
          }
        }

        // Check for possible traces to use for this point
        let possible = [];

        if (
          (top === "connect" &&
            right === "connect" &&
            left !== "connect" &&
            bottom !== "connect") ||
          (top !== "blocked" &&
            right !== "blocked" &&
            left === "blocked" &&
            bottom === "blocked")
        )
          possible.push("L");
        if (
          (top === "connect" &&
            left === "connect" &&
            right !== "connect" &&
            bottom !== "connect") ||
          (top !== "blocked" &&
            left !== "blocked" &&
            right === "blocked" &&
            bottom === "blocked")
        )
          possible.push("J");
        if (
          (bottom === "connect" &&
            right === "connect" &&
            left !== "connect" &&
            top !== "connect") ||
          (bottom !== "blocked" &&
            right !== "blocked" &&
            left === "blocked" &&
            top === "blocked")
        )
          possible.push("F");
        if (
          (bottom === "connect" &&
            left === "connect" &&
            right !== "connect" &&
            top !== "connect") ||
          (bottom !== "blocked" &&
            left !== "blocked" &&
            right === "blocked" &&
            top === "blocked")
        )
          possible.push("7");
        if (
          (top === "connect" &&
            bottom === "connect" &&
            left !== "connect" &&
            right !== "connect") ||
          (top !== "blocked" &&
            bottom !== "blocked" &&
            left === "blocked" &&
            right === "blocked")
        )
          possible.push("|");
        if (
          (right === "connect" &&
            left === "connect" &&
            top !== "connect" &&
            bottom !== "connect") ||
          (right !== "blocked" &&
            left !== "blocked" &&
            top === "blocked" &&
            bottom === "blocked")
        )
          possible.push("-");

        // If a compatible trace is found apply it and set the changes made flag to true
        if (possible.length === 1) {
          changesMade = true;
          points.set(key, possible[0]);
        }
      }
    }
  } while (changesMade);
};

/**
 * Get the type of connection this space has to the one it is coming from
 * @param {string} point The current trace at this point
 * @param {string} position Relative position iof this trace to the one being examined
 * @returns {string} Returns connect for a valid connection, open for an empty space, and blocked for everything else
 */
const pointConnectionType = (point, position) => {
  if (point === ".") return "open";
  else if (!point || point === "#") return "blocked";
  switch (position) {
    case "top":
      return point === "|" || point === "7" || point === "F"
        ? "connect"
        : "blocked";
    case "right":
      return point === "-" || point === "7" || point === "J"
        ? "connect"
        : "blocked";
    case "bottom":
      return point === "|" || point === "L" || point === "J"
        ? "connect"
        : "blocked";
    case "left":
      return point === "-" || point === "L" || point === "F"
        ? "connect"
        : "blocked";
  }
};

/**
 * Get the key string to use for this location
 * @param {number} y Y coordinate
 * @param {number} x X coordinate
 * @returns
 */
const ptKey = (y, x) => `${y},${x}`;
