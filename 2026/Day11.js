// Puzzle for Day 11: https://adventofcode.com/2026/day/11

/**
 * Main Runner
 * @param {string[]} fileContents The file contents in an array of strings for each line
 * @returns {{part1: *, part2: *}} The puzzle results
 */
export const run = async (fileContents) => {
  // Regex for parsing each line
  let lineReg =
    /acc = (acc|-?\d+) ([+-]) (acc|-?\d+)(?: if acc ([<>]) (-?\d+))?/;

  // Parse each line into an instruction data object
  const instructions = fileContents.map((l) => {
    const matches = l.match(lineReg);

    let param1 = parseInt(matches[1]);
    let param2 = parseInt(matches[3]);

    if (isNaN(param1)) param1 = matches[1];
    if (isNaN(param2)) param2 = matches[3];

    return {
      param1,
      param2,
      operator: matches[2],
      conditionalOperator: matches[4],
      conditionalParam: parseInt(matches[5]),
    };
  });

  let part1 = runProgram(instructions, 2026);
  let part2 = runBackwards(instructions, 2026);

  return { part1, part2 };
};

/**
 * This run the program backwards to take an item id an get all possible locations id's
 * @param {Object[]} instructions The instruction data
 * @param {number} itemId The item id to find
 * @returns The number of possible values to enter to get the item id
 */
const runBackwards = (instructions, itemId) => {
  // Create a queue for the ranges of possible values
  // and add the starting item id
  let queue = [];
  queue.push({
    high: itemId,
    low: itemId,
  });
  // Run each instruction starting form the last one by computing the
  // possible ranges of input values and then combining them down to save time
  for (let i = instructions.length - 1; i >= 0; i--) {
    let nextQueue = processBackwardsRound(queue, instructions[i]);
    queue = combineRanges(nextQueue);
  }

  // Calc amount of numbers
  return queue.reduce((total, { high, low }) => (total += high - low + 1), 0);
};

/**
 * This combines range values to allow for faster answer computation
 * @param {{high: number, low: number}[]} queue The queue of possible valid ranges
 * @returns {{high: number, low: number}[]} Combined ranges queue
 */
const combineRanges = (queue) => {
  // Sort to be ordered by low to high
  queue.sort((a, b) => a.low - b.low).sort((a, b) => a.high - b.high);
  // Track the combined ranges and the current range being calculated's low and high values
  let combinedQueue = [];
  let currentLow = null;
  let currentHigh = null;
  // Attempt to combine each range
  for (let q = 0; q < queue.length; q++) {
    let currentRange = queue[q];
    // Set initial values
    if (currentLow === null && currentHigh === null) {
      currentLow = currentRange.low;
      currentHigh = currentRange.high;
    } else {
      // Some overlap or neighbors
      if (
        (currentLow < currentRange.low &&
          currentHigh < currentRange.high &&
          !(currentHigh < currentRange.low)) ||
        currentHigh + 1 === currentRange.low
      ) {
        currentHigh = currentRange.high;
      }
      // No overlap
      else if (currentHigh < currentRange.low) {
        combinedQueue.push({
          high: currentHigh,
          low: currentLow,
        });
        currentLow = currentRange.low;
        currentHigh = currentRange.high;
      }
    }
  }
  // Push the final range into the combined queue
  combinedQueue.push({
    high: currentHigh,
    low: currentLow,
  });
  return combinedQueue;
};

/**
 * Process all of the range values backwards through this instruction
 * @param {{high: number, low: number}[]} queue The queue of range values to process backwards through this instruction
 * @param {Object} instruction The instruction data
 * @returns {{high: number, low: number}[]} New queue of range values after processing through this instruction
 */
const processBackwardsRound = (queue, instruction) => {
  // The current instruction
  const { param1, param2, operator, conditionalOperator, conditionalParam } =
    instruction;
  // Queue of ranges to return
  let nextQueue = [];
  while (queue.length > 0) {
    // Get the current range and process itr through the instruction
    let { high, low } = queue.shift();

    let { newHigh, newLow } = processOperationBackwards(
      { high, low },
      param1,
      param2,
      operator,
    );

    // Is this is a conditional instruction
    if (conditionalOperator && conditionalParam) {
      // Greater than
      if (conditionalOperator === ">") {
        // Applied Rule
        // Range is fine as is
        if (newLow > conditionalParam) {
          nextQueue.push({
            high: newHigh,
            low: newLow,
          });
        }
        // Trim down range
        else if (newLow <= conditionalParam && newHigh > conditionalParam) {
          nextQueue.push({
            high: newHigh,
            low: conditionalParam + 1,
          });
        }

        // Not Applied Rule
        // Range is fine as is
        if (high <= conditionalParam) {
          nextQueue.push({
            high: high,
            low: low,
          });
        }
        // Trim down range
        else if (high > conditionalParam && low <= conditionalParam) {
          nextQueue.push({
            high: conditionalParam,
            low: low,
          });
        }
      }
      // Less than
      else {
        // Applied Rule
        // Range is fine as is
        if (newHigh < conditionalParam) {
          nextQueue.push({
            high: newHigh,
            low: newLow,
          });
        }
        // Trim down range
        else if (newHigh >= conditionalParam && newLow < conditionalParam) {
          nextQueue.push({
            high: conditionalParam - 1,
            low: newLow,
          });
        }

        // Not Applied Rule
        // Range is fine as is
        if (low >= conditionalParam) {
          nextQueue.push({
            high: high,
            low: low,
          });
        }
        // Trim down range
        else if (low < conditionalParam && high >= conditionalParam) {
          nextQueue.push({
            high: high,
            low: conditionalParam,
          });
        }
      }
    }
    // Not a conditional rule then do not branch and just return the processed range
    else {
      nextQueue.push({
        high: newHigh,
        low: newLow,
      });
    }
  }
  return nextQueue;
};

/**
 *
 * @param {{high: number, low: number}} param0 The range
 * @param {number | null} param1 The param 1 value for minus operations
 * @param {number | null} param2 The param 2 value for plus operations
 * @param {string} operator
 * @returns
 */
const processOperationBackwards = ({ high, low }, param1, param2, operator) => {
  if (operator === "+") {
    return { newHigh: high - param2, newLow: low - param2 };
  } else {
    return { newHigh: param1 - low, newLow: param1 - high };
  }
};

/**
 * Run the program with an item id to get the location id
 * @param {Object[]} instructions The instructions object data
 * @param {number} itemId The item id to find the location of
 * @returns {number} The location id
 */
const runProgram = (instructions, itemId) => {
  // Current accumulator value
  let acc = itemId;

  // Process each rule
  for (let i = 0; i < instructions.length; i++) {
    const { param1, param2, operator, conditionalOperator, conditionalParam } =
      instructions[i];
    if (conditionalOperator && conditionalParam) {
      if (eval(`acc ${conditionalOperator} ${conditionalParam}`))
        acc = eval(`${param1} ${operator} ${param2}`);
    } else {
      acc = eval(`${param1} ${operator} ${param2}`);
    }
  }

  return acc;
};
