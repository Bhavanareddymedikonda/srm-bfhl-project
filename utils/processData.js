/**
 * Core processing logic for graph/tree construction, validation, and analysis
 * Handles: validation, duplicate detection, cycle detection, tree building, depth calculation
 */

/**
 * Validates a single edge string
 * Valid format: "X->Y" where X and Y are single uppercase letters (A-Z)
 * @param {string} edge - Edge to validate
 * @returns {object} { isValid: boolean, from: string, to: string }
 */
function validateEdge(edge) {
  // Trim whitespace
  const trimmed = String(edge).trim();

  // Check format: single letter -> single letter
  const regex = /^[A-Z]->[A-Z]$/;

  if (!regex.test(trimmed)) {
    return { isValid: false, from: null, to: null };
  }

  const [from, to] = trimmed.split("->").map((e) => e.trim());

  // Rule: A node cannot point to itself
  if (from === to) {
    return { isValid: false, from: null, to: null };
  }

  return { isValid: true, from, to };
}

/**
 * Processes raw data array and separates into valid and invalid entries
 * Handles duplicate edge detection
 * @param {array} data - Raw input data array
 * @returns {object} { validEdges: [], invalidEntries: [], duplicateEdges: [] }
 */
function processInput(data) {
  const validEdges = [];
  const invalidEntries = [];
  const duplicateEdges = [];
  const seenEdges = new Set();

  if (!Array.isArray(data)) {
    return { validEdges: [], invalidEntries: [data], duplicateEdges: [] };
  }

  for (let i = 0; i < data.length; i++) {
    const entry = data[i];
    const validation = validateEdge(entry);

    if (!validation.isValid) {
      invalidEntries.push(entry);
    } else {
      const edge = `${validation.from}->${validation.to}`;

      if (seenEdges.has(edge)) {
        // Duplicate edge
        if (!duplicateEdges.includes(edge)) {
          duplicateEdges.push(edge);
        }
      } else {
        validEdges.push({ from: validation.from, to: validation.to });
        seenEdges.add(edge);
      }
    }
  }

  return {
    validEdges,
    invalidEntries,
    duplicateEdges,
  };
}

/**
 * Builds adjacency list from valid edges
 * Handles multi-parent rule: if a node has multiple parents, keep only first
 * @param {array} validEdges - Array of valid edge objects
 * @returns {object} { graph: {}, childToParent: {} }
 */
function buildGraph(validEdges) {
  const graph = {}; // adjacency list: node -> [children]
  const childToParent = {}; // track first parent of each child
  const allNodes = new Set();

  for (const { from, to } of validEdges) {
    allNodes.add(from);
    allNodes.add(to);

    // Multi-parent rule: only accept first parent
    if (childToParent[to] === undefined) {
      childToParent[to] = from;
      if (!graph[from]) graph[from] = [];
      graph[from].push(to);
    }
    // else: ignore this edge, child already has a parent
  }

  // Initialize nodes without outgoing edges
  for (const node of allNodes) {
    if (!graph[node]) {
      graph[node] = [];
    }
  }

  return { graph, childToParent, allNodes };
}

/**
 * Detects cycle in a connected component using DFS
 * @param {string} startNode - Node to start DFS from
 * @param {object} graph - Adjacency list
 * @returns {boolean} true if cycle detected
 */
function hasCycle(startNode, graph) {
  const VISITING = "visiting";
  const VISITED = "visited";
  const colors = {};

  function dfs(node) {
    colors[node] = VISITING;

    for (const child of graph[node] || []) {
      if (colors[child] === VISITING) {
        return true; // Back edge found, cycle exists
      }
      if (colors[child] === undefined && dfs(child)) {
        return true;
      }
    }

    colors[node] = VISITED;
    return false;
  }

  return dfs(startNode);
}

/**
 * Finds all roots in a graph (nodes that never appear as children)
 * @param {object} childToParent - Map of child -> parent
 * @param {Set} allNodes - All nodes in graph
 * @returns {array} Array of root nodes
 */
function findRoots(childToParent, allNodes) {
  const roots = [];
  for (const node of allNodes) {
    if (childToParent[node] === undefined) {
      roots.push(node);
    }
  }
  return roots.sort(); // Sort for consistency
}

/**
 * Builds tree structure (nested JSON) using DFS, starting from a root
 * Only includes edges through valid parents (multi-parent rule)
 * @param {string} root - Root node
 * @param {object} graph - Adjacency list
 * @param {object} childToParent - Child -> parent mapping
 * @returns {object} Tree structure as nested JSON
 */
function buildTree(root, graph, childToParent) {
  const tree = {};

  function dfs(node) {
    const subtree = {};

    for (const child of graph[node] || []) {
      // Only include if this is the assigned parent
      if (childToParent[child] === node) {
        subtree[child] = dfs(child);
      }
    }

    return subtree;
  }

  tree[root] = dfs(root);
  return tree;
}

/**
 * Calculates maximum depth in a tree (longest root-to-leaf path)
 * @param {object} treeNode - Tree node (value of tree[root])
 * @returns {number} Maximum depth (number of nodes in longest path)
 */
function calculateDepth(treeNode) {
  if (Object.keys(treeNode).length === 0) {
    return 1; // Leaf node
  }

  let maxChildDepth = 0;
  for (const child of Object.values(treeNode)) {
    maxChildDepth = Math.max(maxChildDepth, calculateDepth(child));
  }

  return 1 + maxChildDepth;
}

/**
 * Counts total nodes in a tree
 * @param {object} treeNode - Tree node
 * @returns {number} Total nodes
 */
function countNodes(treeNode) {
  let count = 1; // Current node
  for (const child of Object.values(treeNode)) {
    count += countNodes(child);
  }
  return count;
}

/**
 * Main processing function
 * Validates input, builds graphs, detects cycles, constructs trees, and calculates metrics
 * @param {array} data - Input data array
 * @returns {object} Processing result with hierarchies, invalid entries, duplicates, and summary
 */
function processData(data) {
  // Step 1: Validate and process input
  const { validEdges, invalidEntries, duplicateEdges } = processInput(data);

  // Step 2: Build graph
  const { graph, childToParent, allNodes } = buildGraph(validEdges);

  // Step 3: Find all roots
  const roots = findRoots(childToParent, allNodes);

  // Step 4: Build hierarchies and detect cycles
  const hierarchies = [];
  let totalCycles = 0;

  for (const root of roots) {
    const cycleExists = hasCycle(root, graph);

    if (cycleExists) {
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true,
      });
      totalCycles++;
    } else {
      const tree = buildTree(root, graph, childToParent);
      const depth = calculateDepth(tree[root]);
      const nodeCount = countNodes(tree[root]);

      hierarchies.push({
        root,
        tree: tree[root],
        depth,
        has_cycle: false,
      });
    }
  }

  // Step 5: Build summary
  let largestTreeRoot = null;
  let maxNodeCount = 0;

  for (const hierarchy of hierarchies) {
    if (!hierarchy.has_cycle) {
      const nodeCount = countNodes(hierarchy.tree);
      if (nodeCount > maxNodeCount || (nodeCount === maxNodeCount && (largestTreeRoot === null || hierarchy.root < largestTreeRoot))) {
        maxNodeCount = nodeCount;
        largestTreeRoot = hierarchy.root;
      }
    }
  }

  const summary = {
    total_trees: hierarchies.length,
    total_cycles: totalCycles,
    largest_tree_root: largestTreeRoot,
  };

  return {
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary,
  };
}

module.exports = {
  validateEdge,
  processInput,
  buildGraph,
  hasCycle,
  findRoots,
  buildTree,
  calculateDepth,
  countNodes,
  processData,
};
