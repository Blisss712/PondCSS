const grid = [
  {
    title: "Two columns",
    concept: "grid-template-columns",
    eyebrow: "First tracks",
    brief:
      "Turn the pond into a grid with two equal columns and let the two frogs settle into them.",
    hint:
      "Set `display: grid` and `grid-template-columns: 1fr 1fr` on `#pond`.",
    lesson:
      "`grid-template-columns` defines the grid's columns. `1fr 1fr` creates two equal tracks.",
    tailwind: "grid grid-cols-2",
    colors: ["coral", "sky"],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
      },
      items: {},
    },
  },
  {
    title: "Three across",
    concept: "repeat()",
    eyebrow: "Tracks",
    brief:
      "Make room for three frogs in three equal columns. Keep the syntax short.",
    hint:
      "Use `grid-template-columns: repeat(3, 1fr)` on the pond.",
    lesson:
      "`repeat(3, 1fr)` repeats a track definition three times — perfect for equal columns.",
    tailwind: "grid grid-cols-3",
    colors: ["coral", "sunny", "mint"],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
      },
      items: {},
    },
  },
  {
    title: "Rows of their own",
    concept: "grid-template-rows",
    eyebrow: "Rows",
    brief:
      "Stack Coral above Sky in a single column with two equal rows.",
    hint:
      "Set `display: grid`, `grid-template-columns: 1fr`, and `grid-template-rows: 1fr 1fr`.",
    lesson:
      "`grid-template-rows` defines row tracks. Grid gives you two dimensions to play with.",
    tailwind: "grid grid-rows-2",
    colors: ["coral", "sky"],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "1fr",
        gridTemplateRows: "1fr 1fr",
      },
      items: {},
    },
  },
  {
    title: "Room between",
    concept: "gap",
    eyebrow: "Spacing",
    brief:
      "Arrange four frogs in a 2×2 grid, then open a 24px gap between every row and column.",
    hint:
      "Use two equal columns, two equal rows, and `gap: 24px` on `#pond`.",
    lesson:
      "In grid, `gap` spaces both rows and columns at once.",
    tailwind: "grid grid-cols-2 grid-rows-2 gap-6",
    colors: ["coral", "sunny", "mint", "sky"],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateRows: "1fr 1fr",
        gap: "24px",
      },
      items: {},
    },
  },
  {
    title: "Wide pad",
    concept: "grid-column",
    eyebrow: "Spanning",
    brief:
      "Sky wants a wide lily that covers two columns. Let her span two tracks in a three-column grid.",
    hint:
      "Put `grid-column: span 2` on `.frog-sky`.",
    lesson:
      "`grid-column: span 2` makes an item cover two column tracks.",
    tailwind: "col-span-2",
    colors: ["coral", "sky", "mint"],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gridTemplateRows: "1fr 1fr",
      },
      items: { sky: { gridColumn: "span 2" } },
    },
  },
  {
    title: "Tall pad",
    concept: "grid-row",
    eyebrow: "Spanning",
    brief:
      "Coral wants a tall lily that covers both rows. Make her span two row tracks.",
    hint:
      "Put `grid-row: span 2` on `.frog-coral`.",
    lesson:
      "`grid-row: span 2` makes an item cover two row tracks.",
    tailwind: "row-span-2",
    colors: ["coral", "sunny", "mint"],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateRows: "1fr 1fr",
      },
      items: { coral: { gridRow: "span 2" } },
    },
  },
  {
    title: "Center in the cell",
    concept: "justify-items",
    eyebrow: "Cell alignment",
    brief:
      "Each frog sits at the left of its cell. Center all four horizontally inside their columns.",
    hint:
      "Use `justify-items: center` on `#pond`.",
    lesson:
      "`justify-items` aligns every grid item horizontally inside its cell.",
    tailwind: "justify-items-center",
    colors: ["coral", "sunny", "mint", "sky"],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateRows: "1fr 1fr",
        justifyItems: "center",
      },
      items: {},
    },
  },
  {
    title: "Right side of the cell",
    concept: "justify-items",
    eyebrow: "Cell alignment",
    brief:
      "Now push every frog to the right edge of its own cell.",
    hint:
      "Use `justify-items: end` on `#pond`.",
    lesson:
      "`justify-items: end` aligns grid items against the end of their column.",
    tailwind: "justify-items-end",
    colors: ["coral", "sunny", "mint", "sky"],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateRows: "1fr 1fr",
        justifyItems: "end",
      },
      items: {},
    },
  },
  {
    title: "Middle of the cell",
    concept: "align-items",
    eyebrow: "Cell alignment",
    brief:
      "Center all four frogs vertically inside their grid cells — top to bottom.",
    hint:
      "Use `align-items: center` on `#pond` in grid mode.",
    lesson:
      "In grid, `align-items` centers items vertically inside their row tracks.",
    tailwind: "items-center",
    colors: ["coral", "sunny", "mint", "sky"],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateRows: "1fr 1fr",
        alignItems: "center",
      },
      items: {},
    },
  },
  {
    title: "Bottom of the cell",
    concept: "align-items",
    eyebrow: "Cell alignment",
    brief:
      "Send every frog to the bottom edge of its cell.",
    hint:
      "Use `align-items: end` on `#pond`.",
    lesson:
      "`align-items: end` aligns grid items against the bottom of their row.",
    tailwind: "items-end",
    colors: ["coral", "sunny", "mint", "sky"],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateRows: "1fr 1fr",
        alignItems: "end",
      },
      items: {},
    },
  },
  {
    title: "Named homes",
    concept: "grid-template-areas",
    eyebrow: "Areas",
    brief:
      "Draw a map of the pond with named areas, then send each frog to the area that matches its color.",
    hint:
      "Set `grid-template-areas: \"coral coral sky\" \"mint plum plum\"` on `#pond`, then give each frog `grid-area: <color>`.",
    lesson:
      "`grid-template-areas` lets you sketch a layout with names, and `grid-area` places items into those named regions.",
    tailwind:
      "grid-cols-3 [grid-template-areas:'coral_coral_sky'_'mint_plum_plum'] · [grid-area:coral]",
    colors: ["coral", "sky", "mint", "plum"],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gridTemplateRows: "1fr 1fr",
        gridTemplateAreas: '"coral coral sky" "mint plum plum"',
      },
      items: {
        coral: { gridArea: "coral" },
        sky: { gridArea: "sky" },
        mint: { gridArea: "mint" },
        plum: { gridArea: "plum" },
      },
    },
  },
  {
    title: "Full-width leap",
    concept: "grid-column: 1 / -1",
    eyebrow: "Full span",
    brief:
      "Sunny wants the whole middle row. Stretch her from the first grid line to the last.",
    hint:
      "Put `grid-column: 1 / -1` on `.frog-sunny`.",
    lesson:
      "`grid-column: 1 / -1` spans an item across every column track.",
    tailwind: "col-span-full",
    colors: ["coral", "sunny", "mint", "sky"],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gridTemplateRows: "repeat(3, 1fr)",
      },
      items: { sunny: { gridColumn: "1 / -1" } },
    },
  },
  {
    title: "Two-row stretch",
    concept: "grid-row: 2 / 4",
    eyebrow: "Line numbers",
    brief:
      "Mint wants to stretch from the start of row 2 to the end of row 3. Use grid line numbers.",
    hint:
      "Put `grid-row: 2 / 4` on `.frog-mint`.",
    lesson:
      "Grid lines are numbered. `grid-row: 2 / 4` starts at line 2 and ends at line 4.",
    tailwind: "row-start-2 row-end-4",
    colors: ["coral", "sunny", "mint", "sky"],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gridTemplateRows: "repeat(3, 1fr)",
      },
      items: { mint: { gridRow: "2 / 4" } },
    },
  },
  {
    title: "Column flow",
    concept: "grid-auto-flow",
    eyebrow: "Auto flow",
    brief:
      "Fill the grid top-to-bottom first, then move to the next column. Four frogs, two rows.",
    hint:
      "Use `grid-auto-flow: column`, `grid-template-rows: repeat(2, 1fr)`, and `grid-auto-columns: 1fr` on `#pond`.",
    lesson:
      "`grid-auto-flow: column` fills columns before rows. It changes the direction auto-placed items travel.",
    tailwind: "grid grid-flow-col grid-rows-2 auto-cols-fr",
    colors: ["coral", "sunny", "mint", "sky"],
    solution: {
      pond: {
        display: "grid",
        gridTemplateRows: "repeat(2, 1fr)",
        gridAutoFlow: "column",
        gridAutoColumns: "1fr",
      },
      items: {},
    },
  },
  {
    title: "The grid finale",
    concept: "finale",
    eyebrow: "Grid finale",
    brief:
      "Build a 3×2 grid with a 16px gap. Let Sunny span two columns and send Mint to the right edge of her cell.",
    hint:
      "Use `grid-template-columns: repeat(3, 1fr)`, `grid-template-rows: repeat(2, 1fr)`, `gap: 16px`, then `grid-column: span 2` on Sunny and `justify-self: end` on Mint.",
    lesson:
      "Tracks, gaps, spans, and per-item alignment combine to place every item precisely.",
    tailwind:
      "grid grid-cols-3 grid-rows-2 gap-4 · col-span-2 · justify-self-end",
    colors: ["coral", "sunny", "mint", "sky"],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gridTemplateRows: "repeat(2, 1fr)",
        gap: "16px",
      },
      items: {
        sunny: { gridColumn: "span 2" },
        mint: { justifySelf: "end" },
      },
    },
  },
];

export default grid;
