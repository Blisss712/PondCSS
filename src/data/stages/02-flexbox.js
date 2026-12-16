const flexbox = [
  {
    title: "The far lily",
    concept: "justify-content",
    eyebrow: "Warm-up",
    brief:
      "Coral is drifting by the reeds. Send her to the far right edge of the pond.",
    hint:
      "`justify-content` aligns items along the main axis (left → right by default). `flex-end` packs them at the end.",
    lesson:
      "`justify-content: flex-end` packs items against the end of the main axis.",
    tailwind: "justify-end",
    colors: ["coral"],
    solution: { pond: { justifyContent: "flex-end" }, items: {} },
  },
  {
    title: "Huddle up",
    concept: "justify-content",
    eyebrow: "Main axis",
    brief:
      "A cold snap is coming. Bring the three friends together in the middle of the pond.",
    hint: "`center` gathers flex items in the middle of the main axis.",
    lesson:
      "`justify-content: center` gathers items in the middle of the main axis.",
    tailwind: "justify-center",
    colors: ["sky", "coral", "mint"],
    solution: { pond: { justifyContent: "center" }, items: {} },
  },
  {
    title: "Spread out",
    concept: "justify-content",
    eyebrow: "Main axis",
    brief:
      "The pond is wide and the weather is fine. Spread all four frogs out with equal gaps between them.",
    hint:
      "`space-between` puts equal space between items. The first and last frogs hug the edges.",
    lesson:
      "`justify-content: space-between` spreads items apart, with the first and last at the edges.",
    tailwind: "justify-between",
    colors: ["coral", "sunny", "mint", "sky"],
    solution: { pond: { justifyContent: "space-between" }, items: {} },
  },
  {
    title: "Personal space",
    concept: "justify-content",
    eyebrow: "Main axis",
    brief:
      "Now give every frog an equal bubble of personal space on both sides.",
    hint:
      "`space-around` gives every item equal space either side. The edge gaps are half the size of the gaps between frogs.",
    lesson:
      "`justify-content: space-around` gives each item equal space on both sides.",
    tailwind: "justify-around",
    colors: ["coral", "sunny", "mint", "sky"],
    solution: { pond: { justifyContent: "space-around" }, items: {} },
  },
  {
    title: "The deep end",
    concept: "align-items",
    eyebrow: "Cross axis",
    brief:
      "Mint and Sky have had enough sun. Lower them to the bottom edge of the pond.",
    hint:
      "`align-items` aligns items on the cross axis (top → bottom by default). `flex-end` sends them to the bottom.",
    lesson:
      "`align-items: flex-end` aligns all items against the end of the cross axis.",
    tailwind: "items-end",
    colors: ["mint", "sky"],
    solution: { pond: { alignItems: "flex-end" }, items: {} },
  },
  {
    title: "Dead center",
    concept: "both axes",
    eyebrow: "Two axes",
    brief:
      "Plum is nervous. Place them perfectly in the center, both across and down.",
    hint:
      "Combine `justify-content: center` for left/right with `align-items: center` for top/bottom.",
    lesson:
      "Centering both axes takes `justify-content: center` + `align-items: center`.",
    tailwind: "justify-center items-center",
    colors: ["plum"],
    solution: {
      pond: { justifyContent: "center", alignItems: "center" },
      items: {},
    },
  },
  {
    title: "Against the current",
    concept: "flex-direction",
    eyebrow: "Reverse",
    brief:
      "A strong current runs backwards. Reverse the row without changing the frog order in the HTML.",
    hint:
      "`flex-direction: row-reverse` flips the main axis, so items lay out right → left.",
    lesson:
      "`flex-direction: row-reverse` flips the main axis to right → left.",
    tailwind: "flex-row-reverse",
    colors: ["coral", "sunny", "mint", "sky"],
    solution: { pond: { flexDirection: "row-reverse" }, items: {} },
  },
  {
    title: "Frog tower",
    concept: "flex-direction",
    eyebrow: "Column",
    brief:
      "The reeds are blocking the way. Turn this row into a tower, starting at the top-left.",
    hint: "`flex-direction: column` makes the main axis run top → bottom.",
    lesson:
      "`flex-direction: column` turns the main axis vertical, top → bottom.",
    tailwind: "flex-col",
    colors: ["coral", "sunny", "mint"],
    solution: { pond: { flexDirection: "column" }, items: {} },
  },
  {
    title: "The brave one",
    concept: "align-self",
    eyebrow: "One frog",
    brief:
      "Sunny wants to dive to the bottom. Move only Sunny — the other two must stay put.",
    hint:
      "`align-self` lets one item override the container's cross-axis alignment. Target `.frog-sunny`.",
    lesson:
      "`align-self` overrides `align-items` for a single flex item.",
    tailwind: "self-end",
    colors: ["coral", "sunny", "mint"],
    solution: {
      pond: { alignItems: "flex-start" },
      items: { sunny: { alignSelf: "flex-end" } },
    },
  },
  {
    title: "Make room",
    concept: "flex-wrap",
    eyebrow: "New lines",
    brief:
      "The pond is too narrow for one long line. Let the frogs spill onto new rows.",
    hint:
      "Add `flex-wrap: wrap` to the pond so items that don't fit move onto another line.",
    lesson:
      "`flex-wrap: wrap` lets flex items flow onto new lines when they run out of room.",
    tailwind: "flex-wrap",
    colors: ["coral", "sunny", "mint", "sky", "plum", "moss"],
    stageWidth: 400,
    itemSize: 92,
    solution: { pond: { flexWrap: "wrap" }, items: {} },
  },
  {
    title: "Queue jumper",
    concept: "order",
    eyebrow: "One frog",
    brief:
      "Sky is last but wants to lead. Move Sky to the front without touching the HTML.",
    hint:
      "Item-level `order` changes visual order. Lower numbers come first. Target `.frog-sky`.",
    lesson:
      "`order` changes an item's visual position without changing the source order.",
    tailwind: "-order-1",
    colors: ["coral", "sunny", "mint", "sky"],
    solution: {
      pond: { justifyContent: "center" },
      items: { sky: { order: -1 } },
    },
  },
  {
    title: "Top and bottom",
    concept: "align-content",
    eyebrow: "Wrapped rows",
    brief:
      "Let the frogs wrap onto two rows, then open up the gap: first row at the top, last row at the bottom.",
    hint:
      "`align-content` spaces wrapped rows on the cross axis. You'll also need `flex-wrap: wrap`.",
    lesson:
      "`align-content: space-between` spreads wrapped lines from the start to the end of the cross axis.",
    tailwind: "flex-wrap content-between",
    colors: ["coral", "sunny", "mint", "sky", "plum", "moss"],
    stageWidth: 400,
    itemSize: 92,
    solution: {
      pond: { flexWrap: "wrap", alignContent: "space-between" },
      items: {},
    },
  },
  {
    title: "Even bubbles",
    concept: "justify-content",
    eyebrow: "Even space",
    brief:
      "Five frogs, five matching bubbles of space. Spread them so the gaps — including the edges — are all equal.",
    hint:
      "`space-evenly` gives every item equal space around it, including at the two edges.",
    lesson:
      "`justify-content: space-evenly` makes every gap equal: edges and between items.",
    tailwind: "justify-evenly",
    colors: ["coral", "sunny", "mint", "sky", "plum"],
    solution: { pond: { justifyContent: "space-evenly" }, items: {} },
  },
  {
    title: "A little air",
    concept: "gap",
    eyebrow: "Spacing",
    brief:
      "Keep the frogs in a row, but open a consistent 18px gap between every pair.",
    hint:
      "`gap: 18px` on `#pond` spaces flex items without margins.",
    lesson:
      "`gap` adds equal space between flex items — no margin hacks required.",
    tailwind: "gap-[18px]",
    colors: ["coral", "sunny", "mint", "sky", "plum"],
    solution: { pond: { gap: "18px" }, items: {} },
  },
  {
    title: "The grand hop",
    concept: "finale",
    eyebrow: "Flexbox finale",
    brief:
      "One last flexbox leap: reverse the current, add a 14px gap, then center the whole crew perfectly on both axes.",
    hint:
      "Combine `flex-direction: row-reverse`, `gap: 14px`, `justify-content: center`, and `align-items: center` on `#pond`.",
    lesson:
      "Direction, spacing, main-axis alignment, and cross-axis alignment can all work together on one flex container.",
    tailwind: "flex-row-reverse gap-3.5 justify-center items-center",
    colors: ["coral", "sunny", "mint", "sky"],
    solution: {
      pond: {
        flexDirection: "row-reverse",
        gap: "14px",
        justifyContent: "center",
        alignItems: "center",
      },
      items: {},
    },
  },
];

export default flexbox;
