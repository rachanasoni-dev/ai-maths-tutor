import type { Lesson } from "./types";

export interface Topic {
  key: string;
  title: string;
  glyph: string;
  blurb: string;
  ask: string;
  match: RegExp;
  lesson: Omit<Lesson, "id">;
}

export const TOPICS: Topic[] = [
  {
    key: "order",
    title: "Order of operations",
    glyph: "( )",
    blurb: "PEMDAS made simple",
    ask: "Teach me the order of operations",
    match: /order of operations|pemdas|bodmas|bidmas/i,
    lesson: {
      title: "Order of Operations",
      tag: "Foundations",
      intro:
        "When a sum has lots of operations, **the order matters**. Mathematicians agreed on one rule so everybody gets the same answer. Let's learn it.",
      steps: [
        {
          title: "Meet PEMDAS",
          text: "Work in this order: **P**arentheses, **E**xponents, **M**ultiplication and **D**ivision (left to right), then **A**ddition and **S**ubtraction (left to right).",
          math: ["P → E → M/D → A/S"],
        },
        {
          title: "A tricky example",
          text: "What is **3 + 4 × 2**? Many people add first and get 14. But multiplication outranks addition, so we multiply first.",
          math: ["3 + 4 × 2", "= 3 + 8", "= 11"],
        },
        {
          title: "Brackets change everything",
          text: "Brackets are the boss. Anything inside them goes first, even if it is addition.",
          math: ["(3 + 4) × 2", "= 7 × 2", "= 14"],
        },
        {
          title: "Same level? Go left to right",
          text: "Multiplication and division share a level, and so do addition and subtraction. When they sit together, just read from left to right.",
          math: ["24 ÷ 4 × 2", "= 6 × 2", "= 12"],
        },
      ],
      tip: "Try typing any calculation like (6 + 2) × 3 − 4 and I'll walk through it with this exact order.",
    },
  },
  {
    key: "fractions",
    title: "Fractions",
    glyph: "½",
    blurb: "Parts of a whole",
    ask: "Teach me fractions",
    match: /fraction/i,
    lesson: {
      title: "Understanding Fractions",
      tag: "Number sense",
      intro:
        "A fraction is just a way to describe **part of a whole**. Picture a pizza being cut into slices, and you'll never forget how fractions work.",
      visual: {
        type: "pie",
        fractions: [
          { n: 3, d: 4 },
          { n: 6, d: 8 },
        ],
      },
      steps: [
        {
          title: "Slice it up",
          text: "Imagine a pizza cut into **4 equal slices**. If you eat **3** of them, you ate three out of four slices.",
          math: ["[3|4]"],
        },
        {
          title: "Two special numbers",
          text: "The bottom number is the **denominator**. It tells us how many equal pieces the whole has. The top number is the **numerator**. It tells us how many pieces we are talking about.",
          math: ["[numerator|denominator]"],
        },
        {
          title: "Same amount, new look",
          text: "Cut every slice in half and you get 8 slices. Eating 6 of them is exactly the same amount of pizza! These are called **equivalent fractions**. Multiply top and bottom by the same number.",
          math: ["[3|4] = [3 × 2|4 × 2] = [6|8]"],
        },
        {
          title: "Adding fractions",
          text: "To add fractions, the slices must be the same size. When they already match, just add the tops and keep the bottom.",
          math: ["[1|4] + [2|4] = [3|4]"],
        },
      ],
      tip: "Whatever you do to the top of a fraction, do the same to the bottom and the value stays the same. Try typing 1/2 + 1/3!",
    },
  },
  {
    key: "percent",
    title: "Percentages",
    glyph: "%",
    blurb: "Out of one hundred",
    ask: "Explain percentages",
    match: /percent/i,
    lesson: {
      title: "Percentages Made Easy",
      tag: "Everyday maths",
      intro: "**Percent** simply means *out of 100*. Once you see it as a grid of 100 squares, percentages become a piece of cake.",
      visual: { type: "percent", value: 25 },
      steps: [
        {
          title: "Out of one hundred",
          text: "If 25 of the 100 squares are coloured, that is **25 percent**, written 25%. It is the same as the fraction 25 over 100, which is a quarter.",
          math: ["25% = [25|100] = [1|4]"],
        },
        {
          title: "Three shortcuts to memorise",
          text: "**10%** means divide by 10. **50%** means half. **25%** means a quarter. Let's try them on 80.",
          math: ["10% of 80 = 8", "50% of 80 = 40", "25% of 80 = 20"],
        },
        {
          title: "Build any percentage",
          text: "Need 15% of 60? Split it into 10% and 5%. Find each one, then add them together.",
          math: ["10% of 60 = 6", "5% of 60 = 3", "15% of 60 = 6 + 3 = 9"],
        },
      ],
      tip: "Type something like 35% of 240 and I'll show every step on the board.",
    },
  },
  {
    key: "algebra",
    title: "Algebra basics",
    glyph: "x",
    blurb: "Mystery numbers",
    ask: "What is algebra?",
    match: /algebra|variable|unknown/i,
    lesson: {
      title: "Algebra in 4 Minutes",
      tag: "Algebra",
      intro: "Algebra is a detective game. A letter like **x** is a mystery number, and your job is to uncover it.",
      visual: { type: "balance", left: "x + 3", right: "10" },
      steps: [
        {
          title: "Letters are mystery numbers",
          text: "In x + 3 = 10, the letter **x** hides a number. We ask: what number plus 3 makes 10?",
          math: ["x + 3 = 10"],
        },
        {
          title: "The golden balance rule",
          text: "An equation is like a perfectly balanced see-saw. Whatever you do to one side, you must do to the other so it stays level.",
          math: ["x + 3 − 3 = 10 − 3"],
        },
        {
          title: "Reveal the mystery",
          text: "Subtracting 3 from both sides cancels the +3, leaving x all alone. The mystery is solved!",
          math: ["x = 7"],
        },
      ],
      answer: "x = 7",
      tip: "Always do the opposite operation to undo something: add undoes subtract, multiply undoes divide. Type 2x + 3 = 11 to see it live.",
    },
  },
  {
    key: "pythagoras",
    title: "Pythagoras",
    glyph: "△",
    blurb: "Right triangles",
    ask: "Explain the Pythagorean theorem",
    match: /pythag|hypotenuse|right[- ]angle|right triangle/i,
    lesson: {
      title: "The Pythagorean Theorem",
      tag: "Geometry",
      intro: "Here is one of the most famous ideas in maths, and it only works on **right-angled triangles**, the ones with a square corner.",
      visual: { type: "triangle", a: 3, b: 4, c: 5 },
      steps: [
        {
          title: "Meet the triangle",
          text: "The two sides that make the right angle are the **legs**, called a and b. The long slanted side is the **hypotenuse**, called c.",
          math: ["legs: a, b", "hypotenuse: c"],
        },
        {
          title: "The magic formula",
          text: "If you build a square on each side, the two small squares **exactly fill** the big square.",
          math: ["a^2 + b^2 = c^2"],
        },
        {
          title: "Try it with 3 and 4",
          text: "Square each leg, add them, then take the square root to find the hypotenuse.",
          math: ["3^2 + 4^2 = c^2", "9 + 16 = 25", "c = √25 = 5"],
        },
      ],
      answer: "c = 5",
      tip: "3-4-5 is called a Pythagorean triple. Multiply it by anything, like 6-8-10, and it still works.",
    },
  },
  {
    key: "area",
    title: "Area & perimeter",
    glyph: "▭",
    blurb: "Inside and around",
    ask: "Teach me area and perimeter",
    match: /area|perimeter/i,
    lesson: {
      title: "Area & Perimeter",
      tag: "Geometry",
      intro: "Two ideas, two questions. **Area** asks how much space is *inside* a shape. **Perimeter** asks how far it is *around* the edge.",
      visual: { type: "grid", rows: 3, cols: 5, rowLabel: "3", colLabel: "5" },
      steps: [
        {
          title: "Area = covering the floor",
          text: "Count the unit squares that cover the rectangle. 3 rows of 5 squares is a quick multiplication.",
          math: ["Area = length × width", "Area = 5 × 3 = 15"],
        },
        {
          title: "Perimeter = walking the fence",
          text: "Walk around the edge and add up every side. A rectangle has two lengths and two widths.",
          math: ["Perimeter = 2 × (5 + 3)", "= 2 × 8 = 16"],
        },
        {
          title: "Units matter",
          text: "Area is measured in **square** units like cm². Perimeter is measured in plain units like cm, because it is just a length.",
          math: ["15 cm^2", "16 cm"],
        },
      ],
      tip: "A triangle's area is half of a rectangle's area: half × base × height.",
    },
  },
  {
    key: "exponents",
    title: "Exponents",
    glyph: "xⁿ",
    blurb: "Powers & squares",
    ask: "Explain exponents",
    match: /exponent|power|indices|squared|cubed/i,
    lesson: {
      title: "Exponents Explained",
      tag: "Powers",
      intro: "An exponent is a **shortcut for repeated multiplication**. Instead of writing the same number again and again, we write it once with a small power.",
      visual: { type: "grid", rows: 3, cols: 3, rowLabel: "3", colLabel: "3" },
      steps: [
        {
          title: "Repeated multiplication",
          text: "The small number tells you **how many times** to multiply the big number by itself.",
          math: ["2^3 = 2 × 2 × 2 = 8"],
        },
        {
          title: "Why it's called squared",
          text: "3 squared makes a 3 by 3 square of dots. Count them: 9 dots in all!",
          math: ["3^2 = 3 × 3 = 9"],
        },
        {
          title: "Two handy rules",
          text: "Anything to the power of **0** is 1. And when you multiply the same base, just **add** the powers.",
          math: ["5^0 = 1", "2^3 × 2^2 = 2^5 = 32"],
        },
      ],
      tip: "Type 2^10 or (3 + 2)^2 and I'll calculate it step by step.",
    },
  },
  {
    key: "negatives",
    title: "Negative numbers",
    glyph: "±",
    blurb: "Below zero",
    ask: "Teach me negative numbers",
    match: /negative|integer/i,
    lesson: {
      title: "Negative Numbers",
      tag: "Number sense",
      intro: "Negative numbers are just numbers **below zero**, like a freezing temperature. A number line makes them easy to understand.",
      visual: { type: "numberline", from: -6, to: 6, marks: [2, -3], hop: { from: 2, to: -3 } },
      steps: [
        {
          title: "Walk the number line",
          text: "Adding means walking **right**. Subtracting means walking **left**. Start at 2 and subtract 5. You land at −3, passing zero on the way.",
          math: ["2 − 5 = −3"],
        },
        {
          title: "Two negatives make a positive",
          text: "Subtracting a negative is like removing a debt, so you end up **richer**. It turns into an addition.",
          math: ["5 − (−2) = 5 + 2 = 7"],
        },
        {
          title: "Multiplying signs",
          text: "Same signs give a **positive** answer. Different signs give a **negative** answer.",
          math: ["(−3) × (−2) = 6", "(−3) × 2 = −6"],
        },
      ],
      tip: "Type −4 + 9 or 3 × (−5) and I'll show you the steps.",
    },
  },
  {
    key: "primes",
    title: "Prime numbers",
    glyph: "P",
    blurb: "The building blocks",
    ask: "What are prime numbers?",
    match: /prime/i,
    lesson: {
      title: "Prime Numbers",
      tag: "Number theory",
      intro: "Primes are the **atoms of maths**. Every whole number can be built by multiplying primes together.",
      visual: { type: "primes", upTo: 30 },
      steps: [
        {
          title: "What makes a prime?",
          text: "A prime number has exactly **two factors**: 1 and itself. So 7 is prime, because only 1 × 7 makes 7.",
          math: ["7 = 1 × 7"],
        },
        {
          title: "Composite numbers",
          text: "A number with more than two factors is called **composite**. For example, 12 can be split in many ways.",
          math: ["12 = 2 × 6 = 3 × 4"],
        },
        {
          title: "Spot the primes",
          text: "Look at the glowing numbers on the board. Notice that **2 is the only even prime**, and that 1 is not prime at all.",
          math: ["2, 3, 5, 7, 11, 13, 17, 19, 23, 29"],
        },
      ],
      tip: "To test if a number is prime, try dividing by 2, 3, 5 and 7. If none work (for numbers under 100), it's prime!",
    },
  },
  {
    key: "multiplication",
    title: "Multiplication",
    glyph: "×",
    blurb: "Fast tricks",
    ask: "Teach me multiplication tricks",
    match: /multipl|times table/i,
    lesson: {
      title: "Multiplication, Visually",
      tag: "Arithmetic",
      intro: "Multiplication is just **fast adding**. Once you see it as rows of dots, it clicks forever.",
      visual: { type: "grid", rows: 4, cols: 6, rowLabel: "4", colLabel: "6" },
      steps: [
        {
          title: "Groups of the same size",
          text: "4 rows with 6 dots in each row. Instead of counting one by one, we say 4 groups of 6.",
          math: ["4 × 6 = 24", "6 + 6 + 6 + 6 = 24"],
        },
        {
          title: "Order doesn't matter",
          text: "Turn the picture on its side and you get 6 rows of 4. The total is the same. That is the **commutative** property.",
          math: ["4 × 6 = 6 × 4"],
        },
        {
          title: "The 9 times trick",
          text: "To multiply by 9, multiply by 10 and subtract one copy of the number. It feels like magic!",
          math: ["9 × 7 = 70 − 7 = 63"],
        },
      ],
      tip: "Break big numbers apart: 14 × 6 is 10 × 6 plus 4 × 6, which is 60 + 24 = 84.",
    },
  },
];

export function matchTopic(text: string): Topic | undefined {
  return TOPICS.find((t) => t.match.test(text));
}
