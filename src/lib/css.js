const CONTAINER_ONLY = new Set([
  "display",
  "flex-direction",
  "flex-flow",
  "flex-wrap",
  "justify-content",
  "align-items",
  "align-content",
  "justify-items",
  "place-items",
  "place-content",
  "gap",
  "row-gap",
  "column-gap",
  "grid",
  "grid-template",
  "grid-template-columns",
  "grid-template-rows",
  "grid-template-areas",
  "grid-auto-columns",
  "grid-auto-rows",
  "grid-auto-flow",
]);

const ITEM_ONLY = new Set([
  "order",
  "flex",
  "flex-grow",
  "flex-shrink",
  "flex-basis",
  "align-self",
  "justify-self",
  "place-self",
  "grid-column",
  "grid-row",
  "grid-column-start",
  "grid-column-end",
  "grid-row-start",
  "grid-row-end",
  "grid-area",
]);

const SHARED = new Set([
  "width",
  "height",
  "min-width",
  "min-height",
  "max-width",
  "max-height",
  "aspect-ratio",
  "padding",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "padding-block",
  "padding-inline",
  "margin",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "margin-block",
  "margin-inline",
  "border",
  "border-top",
  "border-right",
  "border-bottom",
  "border-left",
  "border-width",
  "border-style",
  "border-color",
  "border-top-width",
  "border-right-width",
  "border-bottom-width",
  "border-left-width",
  "border-top-style",
  "border-right-style",
  "border-bottom-style",
  "border-left-style",
  "border-top-color",
  "border-right-color",
  "border-bottom-color",
  "border-left-color",
  "border-radius",
  "border-top-left-radius",
  "border-top-right-radius",
  "border-bottom-left-radius",
  "border-bottom-right-radius",
  "box-sizing",
  "background",
  "background-color",
  "background-image",
  "background-size",
  "background-position",
  "background-repeat",
  "opacity",
  "box-shadow",
  "transform",
  "transform-origin",
  "position",
  "top",
  "right",
  "bottom",
  "left",
  "inset",
  "z-index",
  "overflow",
  "overflow-x",
  "overflow-y",
  "visibility",
  "outline",
]);

function toCamel(property) {
  return property.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
}

function supports(property, value) {
  if (typeof CSS === "undefined" || typeof CSS.supports !== "function") {
    return true;
  }
  try {
    return CSS.supports(property, value);
  } catch {
    return false;
  }
}

function splitTopLevel(input, delimiter) {
  const parts = [];
  let current = "";
  let quote = null;
  let depth = 0;

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];

    if (quote) {
      current += char;
      if (char === quote && input[index - 1] !== "\\") quote = null;
      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      current += char;
      continue;
    }

    if (char === "(") depth += 1;
    if (char === ")") depth = Math.max(0, depth - 1);

    if (char === delimiter && depth === 0) {
      parts.push(current);
      current = "";
      continue;
    }

    current += char;
  }

  parts.push(current);
  return parts;
}

function findTopLevelColon(value) {
  let quote = null;
  let depth = 0;

  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];

    if (quote) {
      if (char === quote && value[index - 1] !== "\\") quote = null;
      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }

    if (char === "(") depth += 1;
    if (char === ")") depth = Math.max(0, depth - 1);
    if (char === ":" && depth === 0) return index;
  }

  return -1;
}

function splitDeclarations(body) {
  const declarations = [];

  for (const segment of splitTopLevel(body, ";")) {
    let buffer = "";

    for (const rawLine of segment.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) continue;

      if (!buffer) {
        buffer = line;
      } else if (findTopLevelColon(line) === -1) {
        buffer = `${buffer} ${line}`;
      } else {
        declarations.push(buffer);
        buffer = line;
      }
    }

    if (buffer) declarations.push(buffer);
  }

  return declarations;
}

function parseSelector(rawSelector) {
  const selector = rawSelector.trim().replace(/\s+/g, " ");

  if (selector === "#pond") return { type: "pond" };
  if (selector === ".frog") return { type: "all-items" };

  const match = selector.match(/^\.frog-([a-z]+)$/);
  if (match) return { type: "item", color: match[1] };

  return null;
}

function propertyLocation(property) {
  if (CONTAINER_ONLY.has(property)) return "container";
  if (ITEM_ONLY.has(property)) return "item";
  if (SHARED.has(property)) return "shared";
  return null;
}

function wrongSelectorMessage(property, location) {
  if (location === "container") {
    return `“${property}” belongs on #pond, not on a frog.`;
  }
  return `“${property}” belongs on a frog, not on #pond. Use .frog-<color>.`;
}

function applyDeclaration(target, property, value) {
  target[toCamel(property)] = value;
}

export function parsePondCss(source) {
  const container = {};
  const items = {};
  const errors = [];
  const clean = source.replace(/\/\*[\s\S]*?\*\//g, "");

  const rulePattern = /([^{}]+)\{([^{}]*)\}/g;
  let ruleMatch;
  let foundRule = false;

  while ((ruleMatch = rulePattern.exec(clean)) !== null) {
    foundRule = true;
    const rawSelectors = ruleMatch[1].trim();
    const body = ruleMatch[2];

    if (!rawSelectors) continue;

    const selectors = rawSelectors
      .split(",")
      .map((selector) => parseSelector(selector));

    if (selectors.some((selector) => selector === null)) {
      errors.push(
        `Unknown selector “${rawSelectors}”. Use #pond, .frog, or .frog-<color>.`,
      );
      continue;
    }

    for (const declaration of splitDeclarations(body)) {
      const colonIndex = findTopLevelColon(declaration);
      if (colonIndex === -1) {
        errors.push(`Couldn't read “${declaration.trim()}”. Try property: value;`);
        continue;
      }

      const property = declaration.slice(0, colonIndex).trim().toLowerCase();
      const value = declaration
        .slice(colonIndex + 1)
        .replace(/!important/gi, "")
        .trim()
        .replace(/\s+/g, " ");

      if (!property || !value) {
        errors.push("That declaration needs both a property and a value.");
        continue;
      }

      const location = propertyLocation(property);
      if (!location) {
        errors.push(`Unknown CSS property “${property}”.`);
        continue;
      }

      if (!supports(property, value)) {
        errors.push(`“${value}” isn't a valid value for ${property}.`);
        continue;
      }

      for (const selector of selectors) {
        if (selector.type === "pond") {
          if (location === "item") {
            errors.push(wrongSelectorMessage(property, "item"));
            continue;
          }
          applyDeclaration(container, property, value);
        } else {
          if (location === "container") {
            errors.push(wrongSelectorMessage(property, "container"));
            continue;
          }

          if (selector.type === "all-items") {
            for (const color of [
              "coral",
              "sunny",
              "mint",
              "sky",
              "plum",
              "moss",
            ]) {
              items[color] = { ...(items[color] ?? {}) };
              applyDeclaration(items[color], property, value);
            }
          } else {
            items[selector.color] = { ...(items[selector.color] ?? {}) };
            applyDeclaration(items[selector.color], property, value);
          }
        }
      }
    }
  }

  if (!foundRule && clean.trim()) {
    errors.push("Wrap your styles in a rule, like #pond { … }.");
  }

  return { container, items, errors };
}

export function itemStyleFor(items, color) {
  return items[color] ?? {};
}

export function hasCssContent(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").trim().length > 0;
}
