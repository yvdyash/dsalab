function predecessors(state) {
  return [state - 1, state - 2].filter((index) => index >= 0);
}

export function parseHeights(text) {
  const parts = text.trim().split(/[\s,]+/);
  if (
    parts.length < 2 ||
    parts.length > 12 ||
    parts.some(
      (part) => !/^\d+$/.test(part) || Number(part) < 1 || Number(part) > 10000,
    )
  ) {
    throw new Error(
      "Enter 2–12 heights from 1 to 10,000, separated by spaces or commas.",
    );
  }
  return parts.map(Number);
}

export const jumpLessons = {
  stairs: {
    title: "Climbing Stairs",
    label: "ways",
    initial: 3,
    max: 12,
    methods: ["recursive", "memo", "table"],
    jump: "stairs",
    summary:
      "Count the routes to each stair by grouping them by their last jump.",
    prompt:
      "Start on the ground below a staircase. Each move can climb either one stair or two. How many different sequences of moves reach the top exactly?",
    recurrence:
      "ways(0) = 1 · ways(1) = 1 · ways(i) = ways(i−1) + ways(i−2) for i ≥ 2",
    dependencies: predecessors,
    evaluate(state, from, values) {
      const value =
        state === 0 ? 1 : values.reduce((sum, count) => sum + count, 0);
      return {
        value,
        choices: from.map((index, i) => ({ from: index, total: values[i] })),
      };
    },
    notes: {
      recursive:
        "Ask for the routes to each possible starting point of the last jump. Watch the same stair get counted in more than one branch.",
      memo: "Save the route count for each stair after computing it. Every later call for that stair reads the saved count.",
      table:
        "Work upward from the ground. When you get to a stair, the route counts for both possible predecessors are ready.",
    },
    editorial: [
      [
        "Why group routes by the last jump?",
        "Every route to stair i ends with either a one-step jump from i − 1 or a two-step jump from i − 2. Appending that last jump to every route to its predecessor produces all the routes in that group. The groups are disjoint because their last jumps differ, so we can add their counts.",
      ],
      [
        "Why is there one way to reach stair zero?",
        "You are already on the ground. The empty sequence is one valid route. It lets a direct jump from the ground contribute one route. Stair 1 has only the route [1]. Stair 2 has [1, 1] and [2].",
      ],
      [
        "Trace the three ways to reach stair 3",
        "Extending the two routes to stair 2 by a one-step jump gives [1, 1, 1] and [2, 1]. Extending the single route to stair 1 by a two-step jump gives [1, 2]. Changing the order of the jumps changes the route.",
      ],
      [
        "How does this connect to Fibonacci?",
        "The recurrence adds the previous two values. The starting values here are 1 and 1, so ways(i) equals F(i + 1) with the usual Fibonacci indexing. Plain recursion repeats work exponentially. Memoization and tabulation compute O(n) states with constant work each. A tabulated solution can keep only two answers and use O(1) auxiliary space.",
      ],
    ],
    problem: {
      title: "LeetCode 70 · Climbing Stairs",
      href: "https://leetcode.com/problems/climbing-stairs/",
    },
  },
  "frog-1": {
    title: "Frog 1",
    label: "cost",
    initial: [10, 30, 40, 20],
    target: (heights) => heights.length - 1,
    stateLabel: (index) => `cost(${index + 1})`,
    methods: ["memo", "table"],
    jump: "frog",
    summary:
      "Compare the cost of the last two possible jumps and reconstruct the cheapest route.",
    prompt:
      "A frog starts on stone 1 and wants to reach the last stone. It can jump forward one or two positions. A jump costs the absolute difference between the two heights. Find the minimum total cost.",
    recurrence:
      "cost(1) = 0 · cost(i) = min(cost(j) + |h[i] − h[j]|) for valid j ∈ {i−1, i−2}",
    dependencies: predecessors,
    evaluate(state, from, values, heights) {
      const choices = from.map((index, i) => {
        const jumpCost = Math.abs(heights[state] - heights[index]);
        return {
          from: index,
          prior: values[i],
          jumpCost,
          total: values[i] + jumpCost,
        };
      });
      // Prefer the nearer predecessor on ties for consistent playback in both modes.
      const best = choices.reduce(
        (best, choice) => (choice.total < best.total ? choice : best),
        { total: Infinity },
      );
      return {
        value: choices.length ? best.total : 0,
        choices,
        previous: best.from,
      };
    },
    notes: {
      memo: "Start at the last stone and ask for its predecessor costs. Cache each stone’s answer and the predecessor chosen by the cheapest route.",
      table:
        "Fill costs from the first stone to the last. Compare the total for each possible predecessor, then remember the cheaper predecessor.",
    },
    editorial: [
      [
        "What does one state represent?",
        "cost(i) is the cheapest total cost from stone 1 to stone i. Starting on stone 1 costs zero. For stone 2 there is only one valid predecessor. From stone 3 onward there are two possibilities for the final jump.",
      ],
      [
        "Derive the transition from the final jump",
        "Suppose the last jump comes from stone j. The cheapest route with that final jump uses the cheapest route to j, so its cost is cost(j) plus the absolute difference in height. Compare the candidate totals. Try heights 10, 30, 11, 25. The final jump from stone 2 costs only 5, but the total via stone 2 is 25. The final jump from stone 3 costs 14 and the total via stone 3 is 15.",
      ],
      [
        "Work through the default heights",
        "With heights 10, 30, 40, 20, reaching stone 3 costs 30 from either valid predecessor. To reach stone 4, jumping from stone 3 costs 30 + 20 = 50. Jumping from stone 2 costs 20 + 10 = 30. The minimum is 30.",
      ],
      [
        "Recover the route and count the work",
        "At stone 4, the chosen predecessor is stone 2, whose predecessor is stone 1. Reverse that chain to get 1 → 2 → 4. If two choices tie, either gives a valid optimum. There are n states and at most two comparisons per state, so memoization and tabulation both take O(n) time. Keep O(n) predecessors to show the path. To compute just the total, tabulation can keep two values.",
      ],
    ],
    problem: {
      title: "AtCoder Educational DP Contest · Frog 1",
      href: "https://atcoder.jp/contests/dp/tasks/dp_a",
    },
  },
};
