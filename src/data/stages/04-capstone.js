const capstone = [
  {
    title: "Size meets flex",
    concept: "flex + sizes",
    eyebrow: "Mix 01",
    brief:
      "Coral wants to be wide and short. In the same flex row, stretch her lily to 140×110px while Sky stays small.",
    hint:
      "Keep `#pond` as a flex row with `justify-content: space-between` and `align-items: center`, then give `.frog-coral` a width of 140px and a height of 110px.",
    lesson:
      "Flex layout positions items; width and height still control each item's own box.",
    tailwind:
      "flex justify-between items-center · w-[140px] h-[110px]",
    colors: ["coral", "sky"],
    matchSize: true,
    solution: {
      pond: { justifyContent: "space-between", alignItems: "center" },
      items: { coral: { width: "140px", height: "110px" } },
    },
  },
  {
    title: "Auto-margin dock",
    concept: "margin + border",
    eyebrow: "Mix 02",
    brief:
      "Keep Coral on the left, but dock Sky at the right edge with an auto margin and give her a 4px sky-blue border.",
    hint:
      "Use `margin-left: auto` and `border: 4px solid #6aafe8` on `.frog-sky`.",
    lesson:
      "Auto margins can push one flex item away from the rest, while a border wraps its box.",
    tailwind: "ml-auto border-4 border-sky",
    colors: ["coral", "sky"],
    matchSize: true,
    checks: [
      {
        selector: ".frog-sky",
        property: "border-top-width",
        expected: "4px",
        kind: "length",
        label: "give Sky a 4px border",
      },
      {
        selector: ".frog-sky",
        property: "border-top-color",
        expected: "#6aafe8",
        kind: "color",
        label: "make Sky's border sky blue",
      },
    ],
    solution: {
      pond: {},
      items: {
        sky: { marginLeft: "auto", border: "4px solid #6aafe8" },
      },
    },
  },
  {
    title: "Wrap with breathing room",
    concept: "wrap + gap + padding",
    eyebrow: "Mix 03",
    brief:
      "Six frogs need to wrap onto new lines with a 14px gap, and every lily needs 6px of padding.",
    hint:
      "Put `flex-wrap: wrap` and `gap: 14px` on `#pond`, then `padding: 6px` on every `.frog-<color>`.",
    lesson:
      "Wrapping, gap, and padding work together to keep a crowded flex row readable.",
    tailwind: "flex-wrap gap-3.5 · p-1.5",
    colors: ["coral", "sunny", "mint", "sky", "plum", "moss"],
    stageWidth: 400,
    itemSize: 92,
    matchSize: true,
    checks: [
      {
        selector: ".frog-coral",
        property: "padding-top",
        expected: "6px",
        kind: "length",
        label: "give every lily 6px of padding",
      },
    ],
    solution: {
      pond: { flexWrap: "wrap", gap: "14px" },
      items: {
        coral: { padding: "6px" },
        sunny: { padding: "6px" },
        mint: { padding: "6px" },
        sky: { padding: "6px" },
        plum: { padding: "6px" },
        moss: { padding: "6px" },
      },
    },
  },
  {
    title: "Grid with padding",
    concept: "grid + padding",
    eyebrow: "Mix 04",
    brief:
      "Build a 2×2 grid with a 10px gap, then give Mint's lily 12px of padding.",
    hint:
      "Use `display: grid`, two equal columns and rows, `gap: 10px`, then `padding: 12px` on `.frog-mint`.",
    lesson:
      "Grid places the item; padding changes the item's own box inside its cell.",
    tailwind:
      "grid grid-cols-2 grid-rows-2 gap-2.5 · p-3",
    colors: ["coral", "sunny", "mint", "sky"],
    matchSize: true,
    checks: [
      {
        selector: ".frog-mint",
        property: "padding-top",
        expected: "12px",
        kind: "length",
        label: "give Mint 12px of padding",
      },
    ],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateRows: "1fr 1fr",
        gap: "10px",
      },
      items: { mint: { padding: "12px" } },
    },
  },
  {
    title: "Column with a standout",
    concept: "column + align-self + width",
    eyebrow: "Mix 05",
    brief:
      "Stack the frogs in a column with a 12px gap. Coral should break out to the right and grow to 150px wide.",
    hint:
      "Use `flex-direction: column` and `gap: 12px` on `#pond`, then `align-self: end` and `width: 150px` on `.frog-coral`.",
    lesson:
      "A column flex container can still have one item override its cross-axis alignment and size.",
    tailwind:
      "flex-col gap-3 · self-end w-[150px]",
    colors: ["coral", "sunny", "mint"],
    matchSize: true,
    solution: {
      pond: { flexDirection: "column", gap: "12px" },
      items: { coral: { alignSelf: "end", width: "150px" } },
    },
  },
  {
    title: "Named reefs",
    concept: "areas + border-radius",
    eyebrow: "Mix 06",
    brief:
      "Use named grid areas: Coral top-left, Mint bottom-left, and Sky stretching down the right side. Give Sky a 4px blue border with 24px rounded corners.",
    hint:
      "Set `grid-template-areas: \"coral sky\" \"mint sky\"` on `#pond`, place each frog with `grid-area`, then style `.frog-sky` with `border: 4px solid #6aafe8` and `border-radius: 24px`.",
    lesson:
      "Named areas solve placement; border and radius style the item's box without moving it.",
    tailwind:
      "grid grid-cols-2 [grid-template-areas:'coral_sky'_'mint_sky'] · [grid-area:sky] border-4 border-sky rounded-3xl",
    colors: ["coral", "sky", "mint"],
    matchSize: true,
    checks: [
      {
        selector: ".frog-sky",
        property: "border-top-width",
        expected: "4px",
        kind: "length",
        label: "give Sky a 4px border",
      },
      {
        selector: ".frog-sky",
        property: "border-top-left-radius",
        expected: "24px",
        kind: "length",
        label: "round Sky's corners by 24px",
      },
    ],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateAreas: '"coral sky" "mint sky"',
      },
      items: {
        coral: { gridArea: "coral" },
        mint: { gridArea: "mint" },
        sky: {
          gridArea: "sky",
          border: "4px solid #6aafe8",
          borderRadius: "24px",
        },
      },
    },
  },
  {
    title: "Full-width leap",
    concept: "span + justify-self",
    eyebrow: "Mix 07",
    brief:
      "Use a 3×3 grid. Send Sunny across the full middle row and push Mint to the right edge of her cell.",
    hint:
      "Use `grid-template-columns: repeat(3, 1fr)` and three rows, then `grid-column: 1 / -1` on Sunny and `justify-self: end` on Mint.",
    lesson:
      "A full-row span and a per-item justify-self can shape one grid in two directions.",
    tailwind:
      "grid grid-cols-3 grid-rows-3 · col-span-full · justify-self-end",
    colors: ["coral", "sunny", "mint", "sky"],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gridTemplateRows: "repeat(3, 1fr)",
      },
      items: {
        sunny: { gridColumn: "1 / -1" },
        mint: { justifySelf: "end" },
      },
    },
  },
  {
    title: "Reverse and shrink",
    concept: "row-reverse + order + width",
    eyebrow: "Mix 08",
    brief:
      "Reverse the flex row, add a 12px gap, shrink Coral to 120px, and move Sky to the front with `order`.",
    hint:
      "Use `flex-direction: row-reverse` and `gap: 12px` on `#pond`, `width: 120px` on `.frog-coral`, and `order: -1` on `.frog-sky`.",
    lesson:
      "Direction, order, gap, and sizing all coexist in one flex container.",
    tailwind:
      "flex-row-reverse gap-3 · w-[120px] · -order-1",
    colors: ["coral", "sunny", "mint", "sky"],
    matchSize: true,
    solution: {
      pond: { flexDirection: "row-reverse", gap: "12px" },
      items: {
        coral: { width: "120px" },
        sky: { order: -1 },
      },
    },
  },
  {
    title: "Grid line-up",
    concept: "line spans + align-self",
    eyebrow: "Mix 09",
    brief:
      "In a 3×2 grid, let Coral stretch down both rows and send Sky to the bottom of her cell.",
    hint:
      "Use three columns and two rows, then `grid-row: 1 / 3` on `.frog-coral` and `align-self: end` on `.frog-sky`.",
    lesson:
      "Line-based spans select tracks; align-self adjusts one item inside its cell.",
    tailwind:
      "grid grid-cols-3 grid-rows-2 · row-start-1 row-end-3 · self-end",
    colors: ["coral", "sky", "mint"],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gridTemplateRows: "1fr 1fr",
      },
      items: {
        coral: { gridRow: "1 / 3" },
        sky: { alignSelf: "end" },
      },
    },
  },
  {
    title: "Push and paint",
    concept: "margin + background",
    eyebrow: "Mix 10",
    brief:
      "Center the row, then push Sky 24px away from Coral and paint her lily sky blue.",
    hint:
      "Use `justify-content: center` on `#pond`, then `margin-left: 24px` and `background-color: #6aafe8` on `.frog-sky`.",
    lesson:
      "Margins create outer space; background-color paints the inside of the box.",
    tailwind: "justify-center ml-6 bg-sky",
    colors: ["coral", "sky", "mint"],
    checks: [
      {
        selector: ".frog-sky",
        property: "background-color",
        expected: "#6aafe8",
        kind: "color",
        label: "paint Sky's lily #6aafe8",
      },
    ],
    solution: {
      pond: { justifyContent: "center" },
      items: {
        sky: { marginLeft: "24px", backgroundColor: "#6aafe8" },
      },
    },
  },
  {
    title: "Tilted stones",
    concept: "width + rotate",
    eyebrow: "Mix 11",
    brief:
      "Spread the row evenly, widen Mint to 120px, and tilt her lily 8 degrees counter-clockwise.",
    hint:
      "Use `justify-content: space-around` on `#pond`, then `width: 120px` and `transform: rotate(-8deg)` on `.frog-mint`.",
    lesson:
      "Rotation is visual only; width still changes the item's box that gets rotated.",
    tailwind:
      "justify-around · w-[120px] rotate-[-8deg]",
    colors: ["coral", "mint", "sky"],
    matchSize: true,
    checks: [
      {
        selector: ".frog-mint",
        property: "transform",
        expected: "rotate(-8deg)",
        kind: "transform",
        label: "tilt Mint by -8deg",
      },
    ],
    solution: {
      pond: { justifyContent: "space-around" },
      items: {
        mint: { width: "120px", transform: "rotate(-8deg)" },
      },
    },
  },
  {
    title: "Boxed in",
    concept: "grid + box-sizing",
    eyebrow: "Mix 12",
    brief:
      "Build a 2×2 grid with an 8px gap. Make Coral's lily exactly 120×120px with 14px padding, a 4px border, and border-box sizing.",
    hint:
      "Use a 2×2 grid with `gap: 8px`, then `box-sizing: border-box`, `width: 120px`, `height: 120px`, `padding: 14px`, and `border: 4px solid #f17d69` on `.frog-coral`.",
    lesson:
      "Inside a grid cell, border-box sizing keeps an item at exactly the size you declare.",
    tailwind:
      "grid grid-cols-2 grid-rows-2 gap-2 · box-border w-[120px] h-[120px] p-3.5 border-4 border-coral",
    colors: ["coral", "sunny", "mint", "sky"],
    matchSize: true,
    showTargetBox: true,
    checks: [
      {
        selector: ".frog-coral",
        property: "box-sizing",
        expected: "border-box",
        kind: "keyword",
        label: "use box-sizing: border-box",
      },
      {
        selector: ".frog-coral",
        property: "padding-top",
        expected: "14px",
        kind: "length",
        label: "keep 14px of padding",
      },
      {
        selector: ".frog-coral",
        property: "border-top-width",
        expected: "4px",
        kind: "length",
        label: "keep a 4px border",
      },
    ],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateRows: "1fr 1fr",
        gap: "8px",
      },
      items: {
        coral: {
          boxSizing: "border-box",
          width: "120px",
          height: "120px",
          padding: "14px",
          border: "4px solid #f17d69",
        },
      },
    },
  },
  {
    title: "Offset reef",
    concept: "position + shadow",
    eyebrow: "Mix 13",
    brief:
      "Keep the row spaced apart, then lift Plum 20px up and 26px right with relative positioning. Add a soft shadow.",
    hint:
      "Use `justify-content: space-between` on `#pond`, then `position: relative`, `top: -20px`, `left: 26px`, and a `box-shadow` on `.frog-plum`.",
    lesson:
      "Relative offsets move an element after layout; shadows decorate the moved box.",
    tailwind:
      "justify-between · relative -top-5 left-[26px] shadow-lg",
    colors: ["coral", "plum"],
    checks: [
      {
        selector: ".frog-plum",
        property: "position",
        expected: "relative",
        kind: "keyword",
        label: "use position: relative on Plum",
      },
      {
        selector: ".frog-plum",
        property: "box-shadow",
        kind: "shadow",
        minBlur: 6,
        label: "give Plum a soft shadow",
      },
    ],
    solution: {
      pond: { justifyContent: "space-between" },
      items: {
        plum: {
          position: "relative",
          top: "-20px",
          left: "26px",
          boxShadow: "0 10px 24px rgba(4, 29, 26, 0.35)",
        },
      },
    },
  },
  {
    title: "Fade and place",
    concept: "grid + opacity + justify-self",
    eyebrow: "Mix 14",
    brief:
      "Build a 2×2 grid with a 12px gap. Center Sky inside her cell and fade her to 50% opacity.",
    hint:
      "Use a 2×2 grid with `gap: 12px`, then `justify-self: center` and `opacity: 0.5` on `.frog-sky`.",
    lesson:
      "Grid alignment and visual styles are independent: opacity never changes placement.",
    tailwind:
      "grid grid-cols-2 grid-rows-2 gap-3 · justify-self-center opacity-50",
    colors: ["coral", "sunny", "mint", "sky"],
    checks: [
      {
        selector: ".frog-sky",
        property: "opacity",
        expected: 0.5,
        kind: "number",
        tolerance: 0.02,
        label: "set Sky's opacity to 0.5",
      },
    ],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateRows: "1fr 1fr",
        gap: "12px",
      },
      items: { sky: { justifySelf: "center", opacity: "0.5" } },
    },
  },
  {
    title: "The grand reef",
    concept: "finale",
    eyebrow: "Final finale",
    brief:
      "The last pond mixes everything: a 3×2 grid with a 12px gap, a two-column span, a bordered and rounded lily, and two per-item overrides. Make it match.",
    hint:
      "Build `grid-template-columns: repeat(3, 1fr)`, `grid-template-rows: repeat(2, 1fr)`, and `gap: 12px`. Then add `grid-column: span 2` to Coral, a 4px Mint border with 20px radius to Mint, `justify-self: end` with `opacity: 0.6` to Plum, and `align-self: end` to Sky.",
    lesson:
      "Real layouts combine tracks, gaps, spans, box styles, and per-item alignment. You just did all of it.",
    tailwind:
      "grid grid-cols-3 grid-rows-2 gap-3 · col-span-2 · border-4 border-mint rounded-[20px] · justify-self-end opacity-60 · self-end",
    colors: ["coral", "mint", "plum", "sky"],
    matchSize: true,
    checks: [
      {
        selector: ".frog-mint",
        property: "border-top-width",
        expected: "4px",
        kind: "length",
        label: "give Mint a 4px border",
      },
      {
        selector: ".frog-mint",
        property: "border-top-left-radius",
        expected: "20px",
        kind: "length",
        label: "round Mint's corners by 20px",
      },
      {
        selector: ".frog-plum",
        property: "opacity",
        expected: 0.6,
        kind: "number",
        tolerance: 0.02,
        label: "fade Plum to 0.6 opacity",
      },
    ],
    solution: {
      pond: {
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gridTemplateRows: "repeat(2, 1fr)",
        gap: "12px",
      },
      items: {
        coral: { gridColumn: "span 2" },
        mint: { border: "4px solid #6fcaa2", borderRadius: "20px" },
        plum: { justifySelf: "end", opacity: "0.6" },
        sky: { alignSelf: "end" },
      },
    },
  },
];

export default capstone;
