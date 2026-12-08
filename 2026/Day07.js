// Puzzle for Day 07: https://adventofcode.com/2026/day/7
import { init } from "z3-solver";

/**
 * Main Runner
 * @param {string[]} fileContents The file contents in an array of strings for each line
 * @returns {{part1: *, part2: *}} The puzzle results
 */
export const run = async (fileContents) => {
  const shovelLoc = findShovel(fileContents);
  const part1 = `${shovelLoc.y},${shovelLoc.x}`;

  const xLoc = await findX(fileContents);
  const part2 = `${xLoc.y},${xLoc.x}`;

  return { part1, part2 };
};

/**
 * Input line regex
 */
const inputReg =
  /([A-z]+) is ((between) ([A-z]+) and ([A-z]+)|(at) (\d+),(\d+)|([+\-\d]+),([+\-\d]+) (from) ([A-z]+))/;

/**
 * Find the location of X
 * @param {string[]} fileContents The file contents in an array of strings for each line
 * @returns {{y: number, x: number}} X's location coordinates
 */
const findX = async (fileContents) => {
  // Initialize Z3
  const { Context } = await init();
  const { Real, Solver } = Context("main");

  // Create solver and a map for storing variables
  const solver = new Solver();
  const vars = new Map();

  /**
   * A factory for creating location variables
   * @param {string} point Location name
   * @returns {y: Real.const, x: Real.const} Location variables
   */
  const pointVarsFactory = (point) => {
    if (!vars.has(point))
      vars.set(point, {
        y: Real.const(`${point}_y`),
        x: Real.const(`${point}_x`),
      });

    return vars.get(point);
  };

  // Parse each line of the input into Z3
  fileContents.forEach((l) => {
    // Use regex to parse each line of the input
    let matches = l.match(inputReg);
    let fromPoint = matches.some((m) => m === "from");
    let betweenPoint = matches.some((m) => m === "between");
    let atPoint = matches.some((m) => m === "at");

    // Add from equation
    if (fromPoint) {
      const root = pointVarsFactory(matches[1]);
      const origin = pointVarsFactory(matches[12]);
      solver.add(root.y.eq(origin.y.add(Real.val(parseInt(matches[9])))));
      solver.add(root.x.eq(origin.x.add(Real.val(parseInt(matches[10])))));
    }
    // Add Between equation
    else if (betweenPoint) {
      const root = pointVarsFactory(matches[1]);
      const aPoint = pointVarsFactory(matches[4]);
      const bPoint = pointVarsFactory(matches[5]);
      solver.add(root.y.eq(aPoint.y.add(bPoint.y).div(Real.val(2))));
      solver.add(root.x.eq(aPoint.x.add(bPoint.x).div(Real.val(2))));
    }
    // Add at equation
    else if (atPoint) {
      const root = pointVarsFactory(matches[1]);
      solver.add(root.y.eq(Real.val(parseInt(matches[7]))));
      solver.add(root.x.eq(Real.val(parseInt(matches[8]))));
    }
  });

  // Check, if it is satisfied with the data provided
  const satisfied = await solver.check();
  if (satisfied != "sat") "Z3 Solver Unsatisfied";

  // Get the model and the X location variables
  const model = solver.model();
  const varX = vars.get("X");
  return {
    y: parseInt(model.eval(varX.y)),
    x: parseInt(model.eval(varX.x)),
  };
};

/**
 * Find the location of SHOVEL
 * @param {string[]} fileContents The file contents in an array of strings for each line
 * @returns {{y: number, x: number}} SHOVEL's location coordinates
 */
const findShovel = (fileContents) => {
  // Create a Map for storing point info
  const points = new Map();
  // Parse each line into the points map
  fileContents.forEach((l) => {
    // Use regex to parse each line of the input
    const matches = l.match(inputReg);
    const fromPoint = matches.some((m) => m === "from");
    const betweenPoint = matches.some((m) => m === "between");
    const atPoint = matches.some((m) => m === "at");

    // Add from Point
    if (fromPoint) {
      points.set(matches[1], {
        type: matches[11],
        yOffset: parseInt(matches[9]),
        xOffset: parseInt(matches[10]),
        originPoint: matches[12],
      });
    }
    // Add between point
    else if (betweenPoint) {
      points.set(matches[1], {
        instruction: matches[2],
        type: matches[3],
        aPoint: matches[4],
        bPoint: matches[5],
      });
    }
    // Add at point
    else if (atPoint) {
      points.set(matches[1], {
        instruction: matches[2],
        type: matches[6],
        y: parseInt(matches[7]),
        x: parseInt(matches[8]),
      });
    }
  });

  // Use a recursive DFS search to find the location of SHOVEL
  return recursiveDFS("SHOVEL", points);
};

/**
 * Use recursive depth first search (DFS) to find the location of the current point
 * @param {string} current The current point name
 * @param {Map<string, object>} points A map of all points and their info
 * @returns {{y: number, x: number}} The location of the current point
 */
const recursiveDFS = (current, points) => {
  // Get the current point info
  let currentInfo = points.get(current);
  // If location is found the return it
  if (currentInfo.type === "at" || (currentInfo.y && currentInfo.x)) {
    return { y: currentInfo.y, x: currentInfo.x };
  }
  // Search for the info needed to satisfy a between rule
  else if (currentInfo.type === "between") {
    // Search for both points locations
    let aPointLoc = recursiveDFS(currentInfo.aPoint, points);
    let bPointLoc = recursiveDFS(currentInfo.bPoint, points);

    // Calc new location value
    currentInfo.y = (aPointLoc.y + bPointLoc.y) / 2;
    currentInfo.x = (aPointLoc.x + bPointLoc.x) / 2;
    return { y: currentInfo.y, x: currentInfo.x };
  }
  // Search for the info needed to satisfy a from rule
  else if (currentInfo.type === "from") {
    // Search for the origin location
    let originLoc = recursiveDFS(currentInfo.originPoint, points);

    // Calc the new location value
    currentInfo.y = originLoc.y + currentInfo.yOffset;
    currentInfo.x = originLoc.x + currentInfo.xOffset;
    return { y: currentInfo.y, x: currentInfo.x };
  }
};
