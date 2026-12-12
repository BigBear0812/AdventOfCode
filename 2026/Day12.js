// Puzzle for Day 12: https://adventofcode.com/2026/day/12

/**
 * Main Runner
 * @param {string[]} fileContents The file contents in an array of strings for each line
 * @returns {{part1: *, part2: *}} The puzzle results
 */
export const run = async (fileContents) => {
  parseInput(fileContents);

  findMundaneDistances();

  let part1 = recursiveSearch("T", 9, "left", "right");

  return { part1 };
};

/**
 * All of the room data from the input
 */
let roomData;

/**
 * Recursively search the schematic
 * @param {string} roomName The room name
 * @param {number} level The level of recursion
 * @param {string} dirEnter The direction to enter the room
 * @param {string} dirLeave The direction to leave the room
 * @returns {number} The distance traveled
 */
const recursiveSearch = memoize((roomName, level, dirEnter, dirLeave) => {
  // If on the bottom level give the distance from the mundane distances
  if (level === 0) {
    return roomData.get(roomName).mundaneDistances.get(dirEnter).get(dirLeave);
  }
  // Otherwise use breadth first search (BFS) to find the distance across this recursive layer
  else {
    // Get the current room and values to traverse it. Always assume the entry and
    // exit on any side is in the middle just like the example.
    let currentRoom = roomData.get(roomName).recursive;
    let midPoint = Math.floor(currentRoom.length / 2);
    let max = currentRoom.length - 1;
    let startY;
    let startX;

    // Get the starting point based on the direction of entry to this room
    if (dirEnter === "top") {
      startY = 0;
      startX = midPoint;
    } else if (dirEnter === "right") {
      startY = midPoint;
      startX = max;
    } else if (dirEnter === "bottom") {
      startY = max;
      startX = midPoint;
    } else if (dirEnter === "left") {
      startY = midPoint;
      startX = 0;
    }

    // Get the end point  based on the direction of leaving this room
    let endY;
    let endX;
    if (dirLeave === "top") {
      endY = 0;
      endX = midPoint;
    } else if (dirLeave === "right") {
      endY = midPoint;
      endX = max;
    } else if (dirLeave === "bottom") {
      endY = max;
      endX = midPoint;
    } else if (dirLeave === "left") {
      endY = midPoint;
      endX = 0;
    }

    // Create a queue for the BFS and track visited locations
    let queue = [];
    queue.push({
      dirEnter,
      y: startY,
      x: startX,
      dist: 0,
    });
    let visited = new Set();

    // Search until the queue is empty
    while (queue.length > 0) {
      // Get the current location
      let { dirEnter, y, x, dist } = queue.shift();
      visited.add(`${dirEnter},${y},${x}`);
      let roomLetter = currentRoom[y][x];

      // Check if the end point has been reached.
      if (y === endY && x === endX) {
        let newDist = recursiveSearch(
          roomLetter,
          level - 1,
          dirEnter,
          dirLeave,
        );
        // If the distance for this location is infinity then this is
        // not valid path. Skip it and continue looking
        if (newDist !== Infinity) {
          return dist + newDist;
        } else {
          continue;
        }
      }

      // Neighbors
      [
        { y: y - 1, x, dirLeave: "top" }, // Up
        { y, x: x + 1, dirLeave: "right" }, // Right
        { y: y + 1, x, dirLeave: "bottom" }, // Down
        { y, x: x - 1, dirLeave: "left" }, // Left
      ]
        // Filter out out of bounds, invalid, or visited neighbors
        .filter(
          ({ y, x, dirLeave }) =>
            y >= 0 &&
            y <= max &&
            x >= 0 &&
            x <= max &&
            dirLeave !== dirEnter &&
            !visited.has(`${y},${x}`),
        )
        // Check each possibility and recurse down to get the next level distance to
        // cross the current room to get to the next room
        .forEach(({ y, x, dirLeave }) => {
          let newDirEnter;
          if (dirLeave === "top") newDirEnter = "bottom";
          if (dirLeave === "right") newDirEnter = "left";
          if (dirLeave === "bottom") newDirEnter = "top";
          if (dirLeave === "left") newDirEnter = "right";

          let moveDistance = recursiveSearch(
            roomLetter,
            level - 1,
            dirEnter,
            dirLeave,
          );

          // If infinity is returned for the resulting distance this
          // is not a valid path so ignore it
          if (moveDistance !== Infinity) {
            let newDist = dist + moveDistance + 1;
            queue.push({
              dirEnter: newDirEnter,
              y,
              x,
              dist: newDist,
            });
          }
        });
    }
    // If no path is found return a distance of infinity
    // to indicate there is no valid path here
    return Infinity;
  }
});

/**
 * Find all of the mundane map path distances from every
 * possible entry to every other possible exit.
 * Pre-computing these with breadth first search (BFS)
 * will save time later.
 */
const findMundaneDistances = () => {
  // Compute this for each room in the room data
  roomData.forEach((room) => {
    // Get the location info for the entrances / exits for the room
    let midPoint = Math.floor(room.mundane.length / 2);
    let top = { y: 0, x: midPoint };
    let right = { y: midPoint, x: room.mundane.length - 1 };
    let bottom = { y: room.mundane.length - 1, x: midPoint };
    let left = { y: midPoint, x: 0 };

    // Mundane distances from top to all other exits
    room.mundaneDistances = new Map();
    let topDistances = new Map();
    topDistances.set("left", bfsMundane(top, left, room.mundane));
    topDistances.set("bottom", bfsMundane(top, bottom, room.mundane));
    topDistances.set("right", bfsMundane(top, right, room.mundane));
    room.mundaneDistances.set("top", topDistances);

    // Mundane distances from right to all other exits
    let rightDistances = new Map();
    rightDistances.set("top", bfsMundane(right, top, room.mundane));
    rightDistances.set("bottom", bfsMundane(right, bottom, room.mundane));
    rightDistances.set("left", bfsMundane(right, left, room.mundane));
    room.mundaneDistances.set("right", rightDistances);

    // Mundane distances from bottom to all other exits
    let bottomDistances = new Map();
    bottomDistances.set("top", bfsMundane(bottom, top, room.mundane));
    bottomDistances.set("right", bfsMundane(bottom, right, room.mundane));
    bottomDistances.set("left", bfsMundane(bottom, left, room.mundane));
    room.mundaneDistances.set("bottom", bottomDistances);

    // Mundane distances from left to all other exits
    let leftDistances = new Map();
    leftDistances.set("top", bfsMundane(left, top, room.mundane));
    leftDistances.set("right", bfsMundane(left, right, room.mundane));
    leftDistances.set("bottom", bfsMundane(left, bottom, room.mundane));
    room.mundaneDistances.set("left", leftDistances);
  });
};

/**
 * Find the distance from start to finish for a mundane map using breadth first search (BFS)
 * @param {{y: number, x: number}} start Start location
 * @param {{y: number, x: number}} end End location
 * @param {string[][]} grid 2d grid of strings for the map
 * @returns {number | Infinity} Distance to get from the entrance to the exit
 */
const bfsMundane = (start, end, grid) => {
  // Max distance in any direction since all rooms are square
  let max = grid.length - 1;

  // Create queue and visited tracking
  let queue = [];
  queue.push({
    y: start.y,
    x: start.x,
    dist: 0,
  });
  let visited = new Set();

  // Continue while there are still places to search
  while (queue.length > 0) {
    // Current location
    let { y, x, dist } = queue.shift();
    visited.add(`${y},${x}`);

    // Check for end location
    if (y === end.y && x === end.x) {
      return dist;
    }

    // Neighbors
    [
      { y: y - 1, x }, // Up
      { y, x: x + 1 }, // Right
      { y: y + 1, x }, // Down
      { y, x: x - 1 }, // Left
    ]
      // Filter out of bounds, invalid, and visited neighbors
      .filter(
        ({ y, x }) =>
          y >= 0 &&
          y <= max &&
          x >= 0 &&
          x <= max &&
          grid[y][x] !== "#" &&
          !visited.has(`${y},${x}`),
      )
      // Add each valid neighbor to the queue
      .forEach(({ y, x }) => {
        queue.push({ y, x, dist: dist + 1 });
      });
  }
  // If no distance found return infinity since there is no valid path
  return Infinity;
};

/**
 * Parse the input into a room data object
 * @param {string[]} fileContents The file contents
 */
const parseInput = (fileContents) => {
  // Regex for getting room name and a map for storing room data
  let roomRegex = /Room "(.)":/;
  let allRooms = new Map();

  // The current room being parsed in
  let currentRoom = {
    name: null,
    recursive: [],
    mundane: [],
  };
  // Count of blank lines
  let blankCount = 0;
  // Current mode for what is being parsed in
  let mode = "name";
  // Parse each line
  fileContents.forEach((l) => {
    // If blank
    if (l === "") {
      blankCount++;
      // If a double blank save room data and reset for next room
      if (blankCount === 2) {
        allRooms.set(currentRoom.name, currentRoom);
        currentRoom = {
          name: null,
          recursive: [],
          mundane: [],
        };
        mode = "name";
      }
      // If a single blank change mode
      else if (blankCount === 1) {
        if (mode === "name") mode = "recursive";
        else if (mode === "recursive") mode = "mundane";
      }
    }
    // Otherwise parse in the next line
    else {
      blankCount = 0;
      // Get room name
      if (mode === "name") {
        currentRoom.name = l.match(roomRegex)[1];
      }
      // Add to recursive map
      else if (mode === "recursive") {
        currentRoom.recursive.push(l.split(""));
      }
      // Add to mundane map
      else if (mode === "mundane") {
        currentRoom.mundane.push(l.split(""));
      }
    }
  });
  // Save last room and set to global object
  allRooms.set(currentRoom.name, currentRoom);
  roomData = allRooms;
};

/**
 * Memoizes the input of the function and caches the results in a hash map.
 * Must be written like this to make it's scope global to the module
 * @param {*} func The function to cache the result of
 * @returns The result of the inputs
 */
function memoize(func) {
  // Create a cache. Using a hash map is exponentially faster than a plain object
  const cache = new Map();

  return function (...args) {
    // Get the JSON string of the args
    const key = JSON.stringify(args);

    // Check if this value has been cached and return it if found
    if (cache.has(key)) {
      return cache.get(key);
    }

    // Otherwise run function and get the result to cache
    const result = func.apply(this, args);
    cache.set(key, result);

    return result;
  };
}
