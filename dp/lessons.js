import { jumpLessons } from "./jump-lessons.js?v=2";

export const approaches = {
  recursive: "Recursion",
  memo: "Memoization",
  table: "Tabulation",
};

export const lessons = {
  factorial: {
    title: "Factorial",
    label: "fact",
    initial: 5,
    max: 12,
    methods: ["recursive", "table"],
    summary:
      "Follow one chain of calls. See what each call waits for and when it can return.",
    prompt:
      "The factorial of n counts how many ways you can arrange n distinct objects. Place one of the n objects first, then arrange the remaining n − 1. Start with five objects and trace how the answer becomes 120.",
    recurrence: "fact(0) = 1 · fact(n) = n × fact(n−1)",
    dependencies: (n) => (n === 0 ? [] : [n - 1]),
    combine: (n, values) => (n === 0 ? 1 : n * values[0]),
    notes: {
      recursive:
        "Each call makes one child call. The stack holds the unfinished multiplications until the base case returns.",
      table:
        "Fill the values from 0 upward. Every entry reads the value one position to its left.",
    },
    editorial: [
      [
        "Why does zero have one arrangement?",
        "There is exactly one way to arrange no objects: the empty arrangement. Returning 1 also lets the first multiplication produce 1! correctly.",
      ],
      [
        "What does the stack remember?",
        "At fact(5), the program still needs to multiply by 5. It waits for fact(4), which is waiting for fact(3). After fact(0) returns, each caller gets its missing value and completes its own multiplication.",
      ],
      [
        "Where does the work go?",
        "There are n + 1 calls and each input occurs once. The call count and maximum stack depth grow linearly. Tabulation also takes linear time. A loop only needs the previous answer when the intermediate values are no longer needed, which reduces auxiliary space to O(1).",
      ],
    ],
  },
  fibonacci: {
    title: "Fibonacci",
    label: "F",
    initial: 8,
    max: 12,
    methods: ["recursive", "memo", "table"],
    summary:
      "See a recursive tree repeat the same work, then follow what happens when a cache remembers the answer.",
    prompt:
      "Start with 0 and 1, then add the previous two numbers to get the next term. Find the term at index n, counting from zero. Begin with F(8) and follow two different paths to the same smaller problem.",
    recurrence: "F(0) = 0 · F(1) = 1 · F(n) = F(n−1) + F(n−2)",
    dependencies: (n) => (n < 2 ? [] : [n - 1, n - 2]),
    combine: (n, values) => (n < 2 ? n : values[0] + values[1]),
    notes: {
      recursive:
        "Each non-base call asks two children for their values. Separate branches solve the same states from scratch.",
      memo: "The first visit computes and saves the state, including base cases. Later calls to it return the saved value immediately.",
      table:
        "Fill the table from small indices to large ones. Highlight the two completed entries that contribute to the next value.",
    },
    editorial: [
      [
        "Where does the extra work come from?",
        "F(8) calls F(7) and F(6). The F(7) branch already evaluates F(6), so the second branch repeats it. Locate F(4) in the state selector and follow its later calls.",
      ],
      [
        "Why can we reuse an answer?",
        "The argument fully specifies the problem. Every call to F(4) has the same result, so a later call can read the stored answer. Store zero like any other value and test whether the cache contains the state.",
      ],
      [
        "How fast does the call count grow?",
        "A naive run has T(n) = 1 + T(n−1) + T(n−2) calls, including one call per base case visit. It grows exponentially, at Θ(φⁿ), where φ is about 1.618. O(2ⁿ) is a simpler upper bound. At n = 8 the naive run makes 67 calls. With base cases cached, the memoized run makes 15 calls, computes nine states, and gets six cache hits.",
      ],
      [
        "How do we find a bottom-up order?",
        "Write down what a state reads. F(i) depends on F(i−1) and F(i−2), so increasing index order makes both predecessors available. Memoization and tabulation do O(n) work. The full table takes O(n) space and tabulation can keep just two values. Memoization stores its cache and keeps a stack of pending calls.",
      ],
    ],
  },
  ...jumpLessons,
};
