const basics = [
  {
    title: "A wider lily",
    concept: "width",
    eyebrow: "Sizes",
    brief:
      "Coral has outgrown her lily. Stretch the pad to 160px wide without changing its height.",
    hint:
      "Set `width` on `.frog-coral`. The dashed ghost shows the exact size to match.",
    lesson:
      "`width` sets the horizontal size of an element. On a flex item it overrides the item's default width.",
    tailwind: "w-40",
    colors: ["coral"],
    matchSize: true,
    showTargetBox: true,
    solution: { pond: {}, items: { coral: { width: "160px" } } },
  },
  {
    title: "A taller lily",
    concept: "height",
    eyebrow: "Sizes",
    brief:
      "Now grow Mint's lily upward. Give it a height of 160px while keeping its width the same.",
    hint:
      "Set `height` on `.frog-mint`. Width and height are independent.",
    lesson:
      "`height` sets the vertical size of an element. Together, width and height form its content box.",
    tailwind: "h-40",
    colors: ["mint"],
    matchSize: true,
    showTargetBox: true,
    solution: { pond: {}, items: { mint: { height: "160px" } } },
  },
  {
    title: "Room to breathe",
    concept: "padding",
    eyebrow: "Box model",
    brief:
      "Give Sunny's lily 16px of padding on every side. The frog should keep her size; the pad around her grows.",
    hint:
      "Use the shorthand `padding: 16px` on `.frog-sunny`. The dashed ghost includes the padding.",
    lesson:
      "`padding` adds space inside an element, between its content and its border.",
    tailwind: "p-4",
    colors: ["sunny"],
    matchSize: true,
    showTargetBox: true,
    checks: [
      {
        selector: ".frog-sunny",
        property: "padding-top",
        expected: "16px",
        kind: "length",
        label: "the lily needs 16px of padding",
      },
    ],
    solution: { pond: {}, items: { sunny: { padding: "16px" } } },
  },
  {
    title: "Ring the lily",
    concept: "border",
    eyebrow: "Box model",
    brief:
      "Draw a 4px solid Coral-colored border around Coral's lily. The frog stays put.",
    hint:
      "The shorthand is `border: 4px solid #f17d69` on `.frog-coral`.",
    lesson:
      "`border` wraps an element. Its width adds to the element's outer size unless you change box-sizing.",
    tailwind: "border-4 border-solid border-coral",
    colors: ["coral"],
    matchSize: true,
    showTargetBox: true,
    checks: [
      {
        selector: ".frog-coral",
        property: "border-top-width",
        expected: "4px",
        kind: "length",
        label: "the lily needs a 4px border",
      },
      {
        selector: ".frog-coral",
        property: "border-top-color",
        expected: "#f17d69",
        kind: "color",
        label: "the border should be Coral",
      },
    ],
    solution: {
      pond: {},
      items: { coral: { border: "4px solid #f17d69" } },
    },
  },
  {
    title: "No squeeze",
    concept: "margin",
    eyebrow: "Box model",
    brief:
      "Sky is crowded on the left. Use an auto margin to push her lily all the way to the right edge.",
    hint:
      "`margin-left: auto` on `.frog-sky` soaks up the free space on the left.",
    lesson:
      "`margin` adds space outside an element. An `auto` margin absorbs leftover space.",
    tailwind: "ml-auto",
    colors: ["sky"],
    solution: { pond: {}, items: { sky: { marginLeft: "auto" } } },
  },
  {
    title: "Never too small",
    concept: "min-width",
    eyebrow: "Sizes",
    brief:
      "Moss wants a tiny 40px lily, but it must never shrink below 128px. Set both and see which wins.",
    hint:
      "Use `width: 40px` and `min-width: 128px` on `.frog-moss`. `min-width` wins when they conflict.",
    lesson:
      "`min-width` sets a floor: the element can grow larger, but never smaller than that value.",
    tailwind: "w-10 min-w-32",
    colors: ["moss"],
    matchSize: true,
    showTargetBox: true,
    checks: [
      {
        selector: ".frog-moss",
        property: "min-width",
        expected: "128px",
        kind: "length",
        label: "set min-width to 128px",
      },
    ],
    solution: {
      pond: {},
      items: { moss: { width: "40px", minWidth: "128px" } },
    },
  },
  {
    title: "Never too big",
    concept: "max-width",
    eyebrow: "Sizes",
    brief:
      "Plum's lily asks for the full width, but should stop at 120px. Cap it without changing the request.",
    hint:
      "Use `width: 100%` with `max-width: 120px` on `.frog-plum`.",
    lesson:
      "`max-width` sets a ceiling: the element can shrink smaller, but never grow past that value.",
    tailwind: "w-full max-w-[120px]",
    colors: ["plum"],
    matchSize: true,
    showTargetBox: true,
    checks: [
      {
        selector: ".frog-plum",
        property: "max-width",
        expected: "120px",
        kind: "length",
        label: "set max-width to 120px",
      },
    ],
    solution: {
      pond: {},
      items: { plum: { width: "100%", maxWidth: "120px" } },
    },
  },
  {
    title: "Paint it gold",
    concept: "background-color",
    eyebrow: "Color",
    brief:
      "Paint Sunny's lily gold. Use the same golden yellow as the target ghost.",
    hint:
      "Set `background-color: #f2c34f` on `.frog-sunny`.",
    lesson:
      "`background-color` fills an element's padding box with a solid color.",
    tailwind: "bg-sunny",
    colors: ["sunny"],
    showTargetBox: true,
    checks: [
      {
        selector: ".frog-sunny",
        property: "background-color",
        expected: "#f2c34f",
        kind: "color",
        label: "paint the lily #f2c34f",
      },
    ],
    solution: {
      pond: {},
      items: { sunny: { backgroundColor: "#f2c34f" } },
    },
  },
  {
    title: "Round the lily",
    concept: "border-radius",
    eyebrow: "Color",
    brief:
      "Give Mint's lily a 4px golden border, then round it into a circle with a 50% radius.",
    hint:
      "Combine `border: 4px solid #f2c34f` and `border-radius: 50%` on `.frog-mint`.",
    lesson:
      "`border-radius` rounds an element's corners. At 50%, a square becomes a circle.",
    tailwind: "rounded-full border-4 border-solid border-sunny",
    colors: ["mint"],
    matchSize: true,
    showTargetBox: true,
    checks: [
      {
        selector: ".frog-mint",
        property: "border-top-width",
        expected: "4px",
        kind: "length",
        label: "add a 4px border",
      },
      {
        selector: ".frog-mint",
        property: "border-top-color",
        expected: "#f2c34f",
        kind: "color",
        label: "make the border Sunny gold",
      },
      {
        selector: ".frog-mint",
        property: "border-top-left-radius",
        expected: "50%",
        kind: "radius",
        label: "round the lily with border-radius: 50%",
      },
    ],
    solution: {
      pond: {},
      items: {
        mint: { border: "4px solid #f2c34f", borderRadius: "50%" },
      },
    },
  },
  {
    title: "The shy frog",
    concept: "opacity",
    eyebrow: "Color",
    brief:
      "Sky is feeling shy. Fade her lily to 45% opacity so the pond shows through.",
    hint:
      "Set `opacity: 0.45` on `.frog-sky`. It accepts a number from 0 to 1.",
    lesson:
      "`opacity` controls how transparent an element is: 1 is solid, 0 is invisible.",
    tailwind: "opacity-[0.45]",
    colors: ["sky"],
    checks: [
      {
        selector: ".frog-sky",
        property: "opacity",
        expected: 0.45,
        kind: "number",
        tolerance: 0.02,
        label: "set opacity to 0.45",
      },
    ],
    solution: { pond: {}, items: { sky: { opacity: "0.45" } } },
  },
  {
    title: "Moon glow",
    concept: "box-shadow",
    eyebrow: "Color",
    brief:
      "A soft golden glow should surround Plum's lily. Light it up with a large blurry shadow.",
    hint:
      "Try `box-shadow: 0 0 24px 6px rgba(242, 195, 79, 0.55)` on `.frog-plum`.",
    lesson:
      "`box-shadow` draws a shadow outside an element. The third length is the blur radius.",
    tailwind: "shadow-[0_0_24px_6px_rgba(242,195,79,0.55)]",
    colors: ["plum"],
    checks: [
      {
        selector: ".frog-plum",
        property: "box-shadow",
        kind: "shadow",
        minBlur: 8,
        label: "add a soft shadow with a blur of at least 8px",
      },
    ],
    solution: {
      pond: {},
      items: {
        plum: {
          boxShadow: "0 0 24px 6px rgba(242, 195, 79, 0.55)",
        },
      },
    },
  },
  {
    title: "Side-step",
    concept: "transform: translate",
    eyebrow: "Transform",
    brief:
      "Shift Coral 36px to the right and 18px up, without disturbing the pond layout.",
    hint:
      "Use `transform: translate(36px, -18px)` on `.frog-coral`.",
    lesson:
      "`translate()` moves an element visually. Unlike margins, it does not affect surrounding layout.",
    tailwind: "translate-x-[36px] -translate-y-[18px]",
    colors: ["coral"],
    solution: {
      pond: {},
      items: { coral: { transform: "translate(36px, -18px)" } },
    },
  },
  {
    title: "Tilt",
    concept: "transform: rotate",
    eyebrow: "Transform",
    brief:
      "Tilt Mint's lily 12 degrees clockwise so it catches the light.",
    hint:
      "Use `transform: rotate(12deg)` on `.frog-mint`.",
    lesson:
      "`rotate()` spins an element around its transform origin without changing layout.",
    tailwind: "rotate-12",
    colors: ["mint"],
    showTargetBox: true,
    checks: [
      {
        selector: ".frog-mint",
        property: "transform",
        expected: "rotate(12deg)",
        kind: "transform",
        label: "rotate the lily 12deg",
      },
    ],
    solution: {
      pond: {},
      items: { mint: { transform: "rotate(12deg)" } },
    },
  },
  {
    title: "Nudge",
    concept: "position: relative",
    eyebrow: "Position",
    brief:
      "Nudge Sky 30px right and 24px up using relative positioning. The layout around her should not move.",
    hint:
      "Set `position: relative` plus `left: 30px` and `top: -24px` on `.frog-sky`.",
    lesson:
      "`position: relative` lets you offset an element with top, right, bottom, and left while keeping its original space.",
    tailwind: "relative -top-6 left-[30px]",
    colors: ["sky"],
    checks: [
      {
        selector: ".frog-sky",
        property: "position",
        expected: "relative",
        kind: "keyword",
        label: "use position: relative",
      },
    ],
    solution: {
      pond: {},
      items: { sky: { position: "relative", top: "-24px", left: "30px" } },
    },
  },
  {
    title: "The exact fit",
    concept: "box-sizing",
    eyebrow: "Box model finale",
    brief:
      "Make Moss's lily exactly 140×140px while keeping 20px of padding, a 6px border, and rounded corners. The declared size must include everything.",
    hint:
      "Start with `box-sizing: border-box`, then set `width: 140px`, `height: 140px`, `padding: 20px`, `border: 6px solid #6fcaa2`, and `border-radius: 24px` on `.frog-moss`.",
    lesson:
      "`box-sizing: border-box` makes width and height include padding and border, so the outer size stays exactly what you declare.",
    tailwind:
      "box-border w-[140px] h-[140px] p-5 border-[6px] border-mint rounded-3xl",
    colors: ["moss"],
    matchSize: true,
    showTargetBox: true,
    checks: [
      {
        selector: ".frog-moss",
        property: "box-sizing",
        expected: "border-box",
        kind: "keyword",
        label: "set box-sizing: border-box",
      },
      {
        selector: ".frog-moss",
        property: "padding-top",
        expected: "20px",
        kind: "length",
        label: "keep 20px of padding",
      },
      {
        selector: ".frog-moss",
        property: "border-top-width",
        expected: "6px",
        kind: "length",
        label: "keep a 6px border",
      },
    ],
    solution: {
      pond: {},
      items: {
        moss: {
          boxSizing: "border-box",
          width: "140px",
          height: "140px",
          padding: "20px",
          border: "6px solid #6fcaa2",
          borderRadius: "24px",
        },
      },
    },
  },
];

export default basics;
