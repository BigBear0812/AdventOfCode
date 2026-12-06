// Puzzle for Day 06: https://adventofcode.com/2026/day/6

/**
 * Main Runner
 * @param {string[]} fileContents The file contents in an array of strings for each line
 * @returns {{part1: *, part2: *}} The puzzle results
 */
export const run = (fileContents) => {
  let graph = new Graph();
  fileContents.map((l) => {
    let splits = l.split("-");
    let start = splits[0];
    splits[1].split(",").forEach((end) => {
      graph.addEdge(start, end);
    });
  });

  let part1 = graph.findMiddle();

  let location2026 = graph.find2026Loc();

  let part2 = `${location2026.y},${location2026.x}`;

  return { part1, part2 };
};

/**
 * A graph for keeping track of all of the light connections
 */
class Graph {
  constructor() {
    this.edges = new Map();
  }

  /**
   * Add an edge to the graph
   * @param {string} from Start node for the edge
   * @param {string} to End node for the edge
   * @param {boolean} reverse Reverse directions when adding opposite edge
   */
  addEdge(from, to) {
    // Get the from and to nodes
    let fromNode = this.#key(from);
    let toNode = this.#key(to);

    // Add the initial node
    // this.edges[fromNode].push(toNode);
    const fromEdges = this.edges.has(fromNode) ? this.edges.get(fromNode) : [];
    fromEdges.push(toNode);
    this.edges.set(fromNode, fromEdges);
    // Add the opposite nodes
    // this.edges[toNode].push(fromNode);
    const toEdges = this.edges.has(toNode) ? this.edges.get(toNode) : [];
    toEdges.push(fromNode);
    this.edges.set(toNode, toEdges);
  }

  /**
   * Used to convert node data into unique strings for identifying each node
   * @param {string} node
   * @returns
   */
  #key(node) {
    return node;
  }

  /**
   * Find the middle by working from the outside in
   */
  findMiddle() {
    let allNodes = Array.from(this.edges.keys());
    let edgeNodes = allNodes.filter((n) => this.edges.get(n).length < 4);

    while (allNodes.length > 1) {
      // Remove last edges from all nodes
      allNodes = allNodes.filter((n) => edgeNodes.indexOf(n) < 0);
      // Check each edge and add any connections that are still in the all nodes set as next round edges
      let nextEdgesSet = new Set();
      edgeNodes.forEach((n) =>
        this.edges
          .get(n)
          .filter((nc) => allNodes.indexOf(nc) >= 0)
          .forEach((nc) => nextEdgesSet.add(nc)),
      );
      edgeNodes = Array.from(nextEdgesSet);
    }

    return allNodes[0];
  }

  /**
   * Finds the location of light 2026
   * @returns {{y: number, x: number}} The location of 2026
   */
  find2026Loc() {
    // Known light coordinates from the problem
    let coordinate1 = { y: 47, x: 30 };
    let coordinate2 = { y: 29, x: 59 };
    let coordinate3 = { y: 56, x: 35 };

    // Find all possible grid rotations and relative positions based on
    // the upper left corner and leading top edge nodes
    let rotations = [];

    // Find all corners
    let corners = Array.from(this.edges.keys()).filter(
      (n) => this.edges.get(n).length === 2,
    );

    // Start a grid layout from each corner
    corners.forEach((corner) => {
      // Use each next node as a possible top edge
      let edgeStarts = this.edges.get(corner);
      edgeStarts.forEach((edge) => {
        // Create a map of relative locations
        let locations = new Map();

        // Record the row start as the corner
        let rowStart = corner;
        let rowStartLocation = { y: 0, x: 0 };
        locations.set(rowStart, rowStartLocation);

        // Set the current to the leading edge and add it to locations
        let current = edge;
        let currentLocation = { y: 0, x: 1 };
        locations.set(current, currentLocation);

        // Process all rows
        while (rowStart) {
          // Process current row
          let isEndRow = this.edges.get(rowStart).length === 2;
          while (current) {
            if (isEndRow) {
              // If the end of the row is reached set current to null to start next row
              if (
                this.edges.get(current).length === 2 &&
                rowStart !== current
              ) {
                current = null;
                currentLocation = null;
              }
              // Else process next element
              else {
                let next = this.edges.get(current).filter((n) => {
                  let edgesLength = this.edges.get(n).length;
                  return (
                    (edgesLength === 3 || edgesLength === 2) &&
                    !locations.has(n)
                  );
                })[0];
                let nextLocation = {
                  y: currentLocation.y,
                  x: currentLocation.x + 1,
                };
                locations.set(next, nextLocation);
                current = next;
                currentLocation = nextLocation;
              }
            } else {
              // If the end of the row is reached set current to null to start next row
              if (
                this.edges.get(current).length === 3 &&
                rowStart !== current
              ) {
                current = null;
                currentLocation = null;
              }
              // Else process next element
              else {
                let next = this.edges.get(current).filter((n) => {
                  let nextEdges = this.edges.get(n);
                  let edgesLength = nextEdges.length;
                  let adjacentIncluded = nextEdges.filter((an) =>
                    locations.has(an),
                  ).length;
                  return (
                    (edgesLength === 4 || edgesLength === 3) &&
                    adjacentIncluded >= 2 &&
                    !locations.has(n)
                  );
                })[0];
                let nextLocation = {
                  y: currentLocation.y,
                  x: currentLocation.x + 1,
                };
                locations.set(next, nextLocation);
                current = next;
                currentLocation = nextLocation;
              }
            }
          }

          // Update the row start to the next row
          let nextRowStart = this.edges.get(rowStart).filter((n) => {
            let edgesLength = this.edges.get(n).length;
            return (
              (edgesLength === 3 || edgesLength === 2) && !locations.has(n)
            );
          })[0];
          let nextRowStartLocation = {
            y: rowStartLocation.y + 1,
            x: rowStartLocation.x,
          };
          // Update to the next row
          if (nextRowStart) {
            locations.set(nextRowStart, nextRowStartLocation);
            current = nextRowStart;
            currentLocation = nextRowStartLocation;
            rowStart = nextRowStart;
            rowStartLocation = nextRowStartLocation;
          }
          // Otherwise the end of the grid has been reached
          else {
            rowStart = null;
          }
        }

        // Add this set of grid locations to the set of all possible rotations
        rotations.push({ locations, corner, edge });
      });
    });

    // Search for the correct rotation
    let foundRotation;
    rotations.forEach((rotation) => {
      // Determine offset from coordinate 1
      let relativeCoordinate1 = rotation.locations.get("1");
      let offsetY = coordinate1.y - relativeCoordinate1.y;
      let offsetX = coordinate1.x - relativeCoordinate1.x;

      // Confirm this rotation with the other coordinates
      let relativeCoordinate2 = rotation.locations.get("2");
      let rotationCoordinate2 = {
        y: relativeCoordinate2.y + offsetY,
        x: relativeCoordinate2.x + offsetX,
      };

      let relativeCoordinate3 = rotation.locations.get("3");
      let rotationCoordinate3 = {
        y: relativeCoordinate3.y + offsetY,
        x: relativeCoordinate3.x + offsetX,
      };

      // If the other coordinates match then record this rotation and it's offset
      // values as the correct rotation
      if (
        rotationCoordinate2.y === coordinate2.y &&
        rotationCoordinate2.x === coordinate2.x &&
        rotationCoordinate3.y === coordinate3.y &&
        rotationCoordinate3.x === coordinate3.x
      ) {
        foundRotation = { rotation, offsetY, offsetX };
      }
    });

    // Use the correct rotation to calculate the actual coordinates of light 2026
    let relativeLocation2026 = foundRotation.rotation.locations.get("2026");
    return {
      y: relativeLocation2026.y + foundRotation.offsetY,
      x: relativeLocation2026.x + foundRotation.offsetX,
    };
  }
}
