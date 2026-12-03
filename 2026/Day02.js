// Puzzle for Day 02: https://adventofcode.com/2026/day/2

/**
 * Main Runner
 * @param {string[]} fileContents The file contents in an array of strings for each line
 * @returns {{part1: *, part2: *}} The puzzle results
 */
export const run = (fileContents) => {
  // Get the initial program from the input
  let program = fileContents[0].split("");

  // Run part 1
  let part1 = runRobotProgram(program);

  // Create a rearranged program for max distance
  let newProgram = rearrangeProgram(program);

  // Run part 2
  let part2 = runRobotProgram(newProgram);

  return { part1, part2 };
};

/**
 * The order of all waypoints
 */
const waypoints = new Map();
waypoints.set("r", 0);
waypoints.set("o", 1);
waypoints.set("y", 2);
waypoints.set("g", 3);
waypoints.set("b", 4);
waypoints.set("v", 5);

/**
 * Calculate the distance between positions
 * @param {number} start The start position
 * @param {number} end The end position
 * @returns {number} The distance the robot must travel to reach the new position
 */
const calcDistance = (start, end) => {
  let distance = end - start;
  // Handle rounding the end of the section into the next section
  if (distance <= 0) distance += 6;
  return distance;
};

/**
 * Calculate the distance between waypoints
 * @param {string} start The start waypoint
 * @param {string} end The end waypoint
 * @returns {number} The distance from the start waypoint to the end waypoint
 */
const calcLetterDist = (start, end) => {
  let startNum = waypoints.get(start);
  let endNum = waypoints.get(end);
  return calcDistance(startNum, endNum);
};

/**
 * Rearrange the program to maximize distance traveled for the robot
 * @param {string[]} program The initial program
 * @returns {string[]} the rearranged program
 */
const rearrangeProgram = (program) => {
  // Count the number of times each letter appears in the program
  let countWaypoints = new Map();
  program.forEach((i) => {
    countWaypoints.set(
      i,
      (countWaypoints.has(i) ? countWaypoints.get(i) : 0) + 1,
    );
  });

  // Get the key from the program to know which letters we will be
  // using and order them according to the waypoints order. This is
  // helpful since we will always start with "r".
  let possibleLetters = Array.from(countWaypoints.keys()).sort(
    (a, b) => waypoints.get(a) - waypoints.get(b),
  );

  // Calculate the order the letters will be used in since each letter
  // will essentially have it's own section to maximize traveled by
  // going the max distance of 6 as many times as possible.
  let order = possibleLetters.splice(0, 1);
  let currLetter = order[0];
  // Calc the distance to each next letter and add the one at the furthest
  // distance as the next letter section to be used in the order. Continue
  // doing this until all letters have been added to the order.
  while (possibleLetters.length > 0) {
    let distances = [];
    for (let letter of possibleLetters) {
      distances.push({
        dist: calcLetterDist(currLetter, letter),
        letter,
      });
    }

    distances.sort((a, b) => a.dist - b.dist);
    let furthest = distances.pop();
    order.push(furthest.letter);
    currLetter = furthest.letter;
    possibleLetters.splice(possibleLetters.indexOf(furthest.letter), 1);
  }

  // Create a new program of letter sections from the count of each
  // letter in the order that was found.
  let newProgram = [];
  for (let o of order) {
    let section = new Array(countWaypoints.get(o)).fill(o);
    newProgram = newProgram.concat(section);
  }
  return newProgram;
};

/**
 * Run the robot through the program, and find the total distance traveled
 * @param {string[]} program The program to run the robot through
 * @returns {number} Distance traveled by the robot
 */
const runRobotProgram = (program) => {
  // Current position and total distance traveled
  let currPos = 0;
  let totalDistance = 0;
  // Get the position of the next waypoint, calc distance and update variables
  for (let w of program) {
    let newPos = waypoints.get(w);
    let distance = calcDistance(currPos, newPos);
    totalDistance += distance;
    currPos = newPos;
  }
  return totalDistance;
};
