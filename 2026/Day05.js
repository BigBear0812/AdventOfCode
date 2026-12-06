// Puzzle for Day 05: https://adventofcode.com/2026/day/5

/**
 * Main Runner
 * @param {string[]} fileContents The file contents in an array of strings for each line
 * @returns {{part1: *, part2: *}} The puzzle results
 */
export const run = (fileContents) => {
  // Regex for parsing buttons information
  let buttonsReg = /\[([*\/]\d|\d|\d->\d|oct|bksp)\]\s?/;
  // Get all of the button info into an array
  let buttons = fileContents[0].split(" ").map((v) => {
    const [_, m] = v.match(buttonsReg);
    // multiply and divide
    if (m.startsWith("*") || m.startsWith("/")) {
      let splits = m.split("");
      return {
        command: splits[0],
        val: parseInt(splits[1]),
      };
    }
    // octal and backspace
    else if (m === "oct" || m === "bksp") {
      return {
        command: m,
      };
    }
    // replace
    else if (m.indexOf("->") != -1) {
      let splits = m.split("->");
      return {
        command: "replace",
        current: parseInt(splits[0]),
        replace: parseInt(splits[1]),
      };
    }
    // append
    else {
      return {
        command: "append",
        val: parseInt(m),
      };
    }
  });

  const part1 = search(buttons, 3);

  const part2 = search(buttons, Infinity, true);

  return { part1, part2 };
};

/**
 * Get the answer for part2 using Depth First Search (DFS)
 * @param {Object[]} buttons Button rules
 * @returns {number} Part2 answer
 */
const search = (buttons, buttonCount, part2 = false) => {
  // Filter out which button only apply to 0 to avoid unnecessary calculations
  let zeroOnlyButtons = buttons.filter(
    (b) =>
      b.command === "append" || (b.command === "replace" && b.current === 0),
  );

  // Track unique values
  let vals = new Set();
  // Keep a queue of all future states to check
  let queue = [];
  queue.push({
    total: 0,
    presses: 0,
  });

  // Continue until queue is empty
  while (queue.length > 0) {
    // Get next state
    let state = queue.pop();

    // For Part 2 ensure this value has not already
    // been seen before adding it to the set
    if (part2 && vals.has(state.total)) {
      continue;
    }
    // Add value to the set
    vals.add(state.total);

    // For part 1 check the button presses count
    if (!part2 && state.presses == buttonCount) {
      continue;
    }

    // Calculate the next states
    if (state.total === 0) {
      zeroOnlyButtons.map((b) =>
        queue.push(processButtonPress(b, state, part2)),
      );
    } else {
      buttons.map((b) => queue.push(processButtonPress(b, state, part2)));
    }
  }
  // Get the total of all values in the set
  return Array.from(vals).reduce((total, val) => total + val, 0);
};

/**
 * Calculate the new state from the button press
 * @param {Object[]} button Button rules
 * @param {{total: number, presses: number}}} state the current state to examine
 * @param {boolean} part2 True if using part 2 rules
 * @returns {{total: number, presses: number}} New state result from the press of the button
 */
const processButtonPress = (button, state, part2 = false) => {
  // Append
  if (button.command === "append") {
    let newTotal = state.total * 10 + button.val;
    return {
      total: checkVal(state.total, newTotal, part2),
      presses: state.presses + 1,
    };
  }
  // Multiply
  else if (button.command === "*") {
    let newTotal = state.total * button.val;
    return {
      total: checkVal(state.total, newTotal, part2),
      presses: state.presses + 1,
    };
  }
  // Divide
  else if (button.command === "/") {
    let newTotal = Math.floor(state.total / button.val);
    return {
      total: checkVal(state.total, newTotal, part2),
      presses: state.presses + 1,
    };
  }
  // Octal Conversion
  else if (button.command === "oct") {
    let newTotal = parseInt(state.total.toString(8));
    return {
      total: checkVal(state.total, newTotal, part2),
      presses: state.presses + 1,
    };
  }
  // Backspace
  else if (button.command === "bksp") {
    let newTotal = Math.floor(state.total / 10);
    return {
      total: checkVal(state.total, newTotal, part2),
      presses: state.presses + 1,
    };
  }
  // Replace
  else if (button.command === "replace") {
    let newTotal = 0;
    let oldTotal = state.total;
    let c = 0;
    do {
      let lastDigit = oldTotal % 10;
      oldTotal = Math.floor(oldTotal / 10);

      if (lastDigit === button.current) lastDigit = button.replace;

      newTotal += lastDigit * Math.pow(10, c);
      c++;
    } while (oldTotal > 0);

    return {
      total: checkVal(state.total, newTotal, part2),
      presses: state.presses + 1,
    };
  }
};

/**
 * Validate the result of the button press
 * @param {number} curVal Current state value
 * @param {number} newVal New value from the button press
 * @param {boolean} part2 True if part2 rules
 * @returns {number} The validated result of this button press
 */
const checkVal = (curVal, newVal, part2 = false) => {
  // For part2 ensure number does not exceed 4 digits
  let output = part2 && newVal > 9999 ? curVal : newVal;
  // Validate the number is non-negative
  return output < 0 ? 0 : output;
};
