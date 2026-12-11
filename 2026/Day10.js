// Puzzle for Day 10: https://adventofcode.com/2026/day/10

/**
 * Main Runner
 * @param {string[]} fileContents The file contents in an array of strings for each line
 * @returns {{part1: *, part2: *}} The puzzle results
 */
export const run = async (fileContents) => {
  console.log(
    "WARNING: This can take over a minute to compute the correct answer!",
  );
  // Parse the input
  let gridSets = parseInput(fileContents);

  // Find the shortest path for each robot
  let stepResultsPart1 = gridSets.map((gs) => gs.map((g) => searchGrid([g])));

  // Compute Part 1 answer
  let part1 = stepResultsPart1.reduce(
    (finalTotal, gs) =>
      (finalTotal =
        finalTotal * gs.reduce((total, g) => (total += g.length), 0)),
    1,
  );

  // Find the shortest path for the robots collectively in each set
  let stepResultsPart2 = gridSets.map((gs) => searchGrid(gs));

  // Compute Part 2 answer
  let part2 = stepResultsPart2.reduce(
    (finalTotal, gs) => (finalTotal = finalTotal * gs.length),
    1,
  );

  return { part1, part2 };
};

/**
 * Search the grid to find the shortest path to get each robot
 * to the shelter using breadth first search (BFS) with A* heuristic
 * @param {Object[]} grids An array of all the grid objects that should be computed to find the end together
 * @returns {string[]} The commands used to make the shortest path
 */
const searchGrid = (grids) => {
  // Create a priority queue and add the starting state
  let queue = new PriorityQueue();
  let startState = {
    gridStates: grids.map((g) => g.start),
    key: grids.map((g) => g.start).join("|"),
  };
  let startPriority = calcPriority(startState.gridStates, grids, 0);
  queue.add(startState, startPriority, []);

  // Compute the end goal
  let endStateKey = grids.map((g) => g.end).join("|");

  // Track visited states
  let visited = new Set();
  // Continue while there are still nodes to examine
  while (queue.hasNodes) {
    // Get the next lowest priority state and add it to visited
    let { val, priority, path } = queue.remove();
    visited.add(val.key);

    // Check for end condition
    if (val.key === endStateKey) {
      return path;
    }

    // Get the next location keys for each direction
    let up = val.gridStates.map((gs, i) => grids[i].grid.get(gs).up);
    let right = val.gridStates.map((gs, i) => grids[i].grid.get(gs).right);
    let down = val.gridStates.map((gs, i) => grids[i].grid.get(gs).down);
    let left = val.gridStates.map((gs, i) => grids[i].grid.get(gs).left);

    // Create all neighbor states
    [
      {
        gridStates: up,
        key: up.join("|"),
        path: [...path, "U"],
        priority: calcPriority(up, grids, path.length + 1),
      },
      {
        gridStates: right,
        key: right.join("|"),
        path: [...path, "R"],
        priority: calcPriority(right, grids, path.length + 1),
      },
      {
        gridStates: down,
        key: down.join("|"),
        path: [...path, "D"],
        priority: calcPriority(down, grids, path.length + 1),
      },
      {
        gridStates: left,
        key: left.join("|"),
        path: [...path, "L"],
        priority: calcPriority(left, grids, path.length + 1),
      },
    ]
      // Filter out any that have been visited already
      .filter((s) => !visited.has(s.key))
      // Add each on to the queue
      .forEach((s) =>
        queue.add(
          {
            gridStates: s.gridStates,
            key: s.key,
          },
          s.priority,
          s.path,
        ),
      );
  }
};

/**
 * Calculate the priority queue value
 * @param {string[]} gridStates The next location keys for each robots
 * @param {Object[]} grids The grid for each robot
 * @param {number} pathLength The length of the path traveled so far
 * @returns {number} Priority queue value
 */
const calcPriority = (gridStates, grids, pathLength) =>
  // Find the robot with the max distance from the end and add the current path length
  gridStates.reduce(
    (highest, gs, i) =>
      highest < grids[i].grid.get(gs).distToEnd
        ? grids[i].grid.get(gs).distToEnd
        : highest,
    0,
  ) + pathLength;

/**
 * Parse the input into usable data objects
 * @param {string[]} fileContents Lines of text from the input file
 * @returns {Object[]} Grid data sets
 */
const parseInput = (fileContents) => {
  // Parse the file to get the grid sets of characters by
  // splitting them up based on blank lines
  let gridSets = [];
  let currentGridSet = [];
  fileContents.forEach((l) => {
    if (l === "") {
      gridSets.push(currentGridSet);
      currentGridSet = [];
    } else {
      currentGridSet.push(l.split(""));
    }
  });
  gridSets.push(currentGridSet);

  gridSets = gridSets.map((g) => {
    // Breakup the grid sets into individual grids by rotating
    // them and splitting up the grids based on solid lines of
    // # characters. Then rotate them back
    let flipped = flipGrid(g);
    let grids = [];
    let currentGrid = [];
    flipped.forEach((l) => {
      let lineChars = new Set(l);
      if (lineChars.size === 1 && currentGrid.length > 0) {
        currentGrid.push([...l]);
        grids.push(flipGrid(currentGrid));
        currentGrid = [];
        currentGrid.push([...l]);
      } else {
        currentGrid.push([...l]);
      }
    });
    // Then convert the 2D array of map data into a
    // hash map of points and their neighbors.
    grids = grids
      .map((g) => {
        let output = new Map();
        let yMax = g.length;
        let xMax = g[0].length;
        let start = findPoint(g, "@");
        let end = findPoint(g, "S");
        for (let y = 0; y < yMax; y++) {
          for (let x = 0; x < xMax; x++) {
            let currentLoc = { y, x };
            let currentKey = ptKey(currentLoc);
            let current = g[currentLoc.y][currentLoc.x];

            if (current === "#") continue;

            // Location coordinates
            let topLoc = { y: y - 1, x };
            let rightLoc = { y, x: x + 1 };
            let bottomLoc = { y: y + 1, x };
            let leftLoc = { y, x: x - 1 };

            // Get the key for each adjacent location
            let topKey = ptKey(topLoc);
            let rightKey = ptKey(rightLoc);
            let bottomKey = ptKey(bottomLoc);
            let leftKey = ptKey(leftLoc);

            // Get the grid symbol for each adjacent location.
            let top = g[topLoc.y][topLoc.x];
            let right = g[rightLoc.y][rightLoc.x];
            let bottom = g[bottomLoc.y][bottomLoc.x];
            let left = g[leftLoc.y][leftLoc.x];
            //let distToEnd = end.y - currentLoc.y + (end.x - currentLoc.x);
            output.set(currentKey, {
              symbol: current,
              distToEnd: null,
              up: top !== "#" ? topKey : currentKey,
              right: right !== "#" ? rightKey : currentKey,
              down: bottom !== "#" ? bottomKey : currentKey,
              left: left !== "#" ? leftKey : currentKey,
            });
          }
        }
        return {
          grid: output,
          start: ptKey(start),
          end: ptKey(end),
        };
      })
      // Add in the distance to the end of the grid for each grid
      // based on the actual distance found using BFS
      .map((go) => {
        go.grid.entries().forEach((gp) => {
          gp[1].distToEnd = searchGridForEnd(go.grid, gp[0], go.end).length;
        });
        return go;
      });
    return grids;
  });

  return gridSets;
};

/**
 * Find the shortest path to the end using breadth first search (BFS)
 * @param {Map<string, Object>} grid The grid info
 * @param {string} start The start point location key
 * @param {string} end The end point location key
 * @returns {string[]} The shortest path to the end
 */
const searchGridForEnd = (grid, start, end) => {
  // Add starting position to the queue
  let queue = [];
  queue.push({
    key: start,
    steps: [],
  });
  // Track previously visited locations
  let visited = new Set();
  while (queue.length > 0) {
    // Get the current spot and add it to the visited set
    let { key, steps } = queue.shift();
    visited.add(key);

    // Check for end condition
    if (key === end) {
      return steps;
    }

    // Next location keys
    let up = grid.get(key).up;
    let right = grid.get(key).right;
    let down = grid.get(key).down;
    let left = grid.get(key).left;

    // Next location data
    [
      { key: up, steps: [...steps, "U"] },
      { key: right, steps: [...steps, "R"] },
      { key: down, steps: [...steps, "D"] },
      { key: left, steps: [...steps, "L"] },
    ]
      .filter((n) => !visited.has(n.key))
      .forEach((n) => {
        queue.push(n);
      });
  }
};

/**
 * Find the location of a specific string in the 2D array
 * @param {string[][]} grid 2D array of strings for the map
 * @param {string} symbol Symbol to search for
 * @returns {{y: number, x: number}} The location of the symbol or null if not found
 */
const findPoint = (grid, symbol) => {
  let yMax = grid.length;
  let xMax = grid[0].length;

  for (let y = 0; y < yMax; y++) {
    for (let x = 0; x < xMax; x++) {
      if (grid[y][x] === symbol) return { y, x };
    }
  }
  return null;
};

/**
 * Flip the grid mirror image 90 degrees
 * @param {string[][]} grid 2D array of strings for the map
 * @returns {string[][]} 2D array of strings for the flipped mirror image 90 degrees
 */
const flipGrid = (grid) => {
  // Bounds for the array
  let yMax = grid.length;
  let xMax = grid[0].length;
  // Flipped array
  let flipped = [];
  for (let x = 0; x < xMax; x++) {
    flipped.push([]);
  }
  for (let x = 0; x < xMax; x++) {
    for (let y = 0; y < yMax; y++) {
      flipped[x][y] = grid[y][x];
    }
  }
  return flipped;
};

/**
 * Get the key string to use for this location
 * @param {{y: number, x: number}}} param0 Y, X coordinates object
 * @returns {string} Point key for Map lookups
 */
const ptKey = ({ y, x }) => `${y},${x}`;

/**
 * A priority queue using a min heap to keep the smallest
 * cost node as the next to be dequeued
 */
class PriorityQueue {
  /**
   * Initialize a new empty array for the heap
   */
  constructor() {
    this.heap = [];
  }

  /**
   * Add a new item to the heap
   * @param {{y: number, x: number, direction: string}} val The node being queued
   * @param {number} priority Its weight in search
   * @param {string[]} path The path history to arrive at this node
   */
  add(val, priority, path) {
    // Create the new node for the heap
    let newNode = { val, priority, path };
    // Push the node on to the end of the heap
    this.heap.push(newNode);
    // Bubble up the node to the correct place
    this.#heapifyUp();
  }

  /**
   * Remove the next item from the heap. Since this is a min heap
   * it will always be the item with the lowest priority
   * @returns {{
   *  val: {y: number, x: number, direction: string},
   *  priority: number,
   *  path: string[]
   * }} The node with the lowest priority value
   */
  remove() {
    // Get the head item from the heap
    const min = this.heap[0];
    // Pop the last item off the heap
    const end = this.heap.pop();
    // If there are still nodes in the heap then
    // add the end node to the front of the heap
    // and heapify down the new node at the top
    // of the heap
    if (this.heap.length > 0) {
      this.heap[0] = end;
      this.#heapifyDown();
    }
    return min;
  }

  /**
   * Return true if there are still nodes to evaluate
   * @returns {boolean} True if the queue has nodes in it
   */
  get hasNodes() {
    return this.heap.length > 0;
  }

  /**
   * Heapify up a new node to the correct place in the heap
   */
  #heapifyUp() {
    // Get the index of the new node that was just added
    let index = this.heap.length - 1;
    // Get the new node
    const current = this.heap[index];
    // Continue moving the index up the heap until it
    // breaks out or reaches the top
    while (index > 0) {
      // Parent index
      let parentIndex = Math.floor((index - 1) / 2);
      // Parent element
      let parent = this.heap[parentIndex];
      // If the current element has larger priority value than
      // it's parent then break out. It is in the correct place
      // in the heap
      if (current.priority >= parent.priority) break;
      // Otherwise swap places with the parent item
      this.#swap(index, parentIndex);
      // Set index to the elements new index which is the
      // parent's old index
      index = parentIndex;
    }
  }

  /**
   * Heapify down a node added to the top of the heap from the
   * bottom into it's correct place
   */
  #heapifyDown() {
    // Starting index of node to heapify down
    let index = 0;
    // Length of the heap
    const length = this.heap.length;
    // The node to move down the heap
    const current = this.heap[0];
    // Continue moving the node down until it breaks out when
    // it find the correct place for the node
    while (true) {
      // Left child index
      let leftChildIdx = 2 * index + 1;
      // Right child index
      let rightChildIdx = 2 * index + 2;
      let leftChild, rightChild;
      let swap = null;

      // If the left child index if valid
      if (leftChildIdx < length) {
        // Left child node
        leftChild = this.heap[leftChildIdx];
        // If the left child priority is less than the current
        // node then swap the current node with the left child
        if (leftChild.priority < current.priority) {
          swap = leftChildIdx;
        }
      }

      // If the right child index is valid
      if (rightChildIdx < length) {
        // Right child node
        rightChild = this.heap[rightChildIdx];
        // If there is not a swap and the right child priority
        // is less than the current priority or if there is a
        // swap and the right child priority is less than the left
        // child priority then swap the current with the right child
        if (
          (swap === null && rightChild.priority < current.priority) ||
          (swap !== null && rightChild.priority < leftChild.priority)
        ) {
          swap = rightChildIdx;
        }
      }

      // If there is no swap then break out of the loop since the
      // current node is now in the correct place in the heap
      if (swap === null) break;

      // Otherwise swap the child node with the current node
      this.#swap(index, swap);
      // Set the current index to the one it was swapped into
      index = swap;
    }
  }

  /**
   * Basic swap method
   * @param {number} index1 Node index 1
   * @param {number} index2 Node index 2
   */
  #swap(index1, index2) {
    let temp = this.heap[index1];
    this.heap[index1] = this.heap[index2];
    this.heap[index2] = temp;
  }
}
