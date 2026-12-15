function computedColor(value) {
  const probe = document.createElement("span");
  probe.style.color = value;
  probe.style.position = "absolute";
  probe.style.opacity = "0";
  document.body.appendChild(probe);
  const result = window.getComputedStyle(probe).color;
  probe.remove();
  return result;
}

function computedTransform(value) {
  const probe = document.createElement("div");
  probe.style.transform = value;
  probe.style.position = "absolute";
  probe.style.opacity = "0";
  document.body.appendChild(probe);
  const result = window.getComputedStyle(probe).transform;
  probe.remove();
  return result;
}

function matrixValues(value) {
  if (!value || value === "none") return null;
  const match = String(value).match(/matrix(?:3d)?\(([^)]+)\)/);
  return match
    ? match[1].split(",").map((number) => Number.parseFloat(number.trim()))
    : null;
}

function matricesMatch(actual, expected) {
  const a = matrixValues(actual);
  const b = matrixValues(expected);
  if (!a || !b || a.length !== b.length) return false;
  return a.every((value, index) => Math.abs(value - b[index]) < 0.002);
}

function radiusPx(value, rect) {
  const number = Number.parseFloat(value);
  if (!Number.isFinite(number)) return null;
  if (String(value).includes("%")) {
    return (number / 100) * Math.min(rect.width, rect.height);
  }
  return number;
}

function verifyCheck(element, check) {
  const computed = window.getComputedStyle(element);
  const actual = computed.getPropertyValue(check.property).trim();
  const tolerance = check.tolerance ?? 1;

  if (check.kind === "color") {
    return actual === computedColor(check.expected);
  }
  if (check.kind === "number") {
    return (
      Math.abs(Number.parseFloat(actual) - Number(check.expected)) <= tolerance
    );
  }
  if (check.kind === "length") {
    return (
      Math.abs(
        Number.parseFloat(actual) - Number.parseFloat(check.expected),
      ) <= tolerance
    );
  }
  if (check.kind === "radius") {
    const rect = element.getBoundingClientRect();
    const a = radiusPx(actual, rect);
    const b = radiusPx(check.expected, rect);
    return a != null && b != null && Math.abs(a - b) <= 1.5;
  }
  if (check.kind === "shadow") {
    if (!actual || actual === "none") return false;
    if (!check.minBlur) return true;
    const lengths = (actual.match(/-?\d*\.?\d+px/g) ?? []).map((length) =>
      Number.parseFloat(length),
    );
    return lengths.some((length) => Math.abs(length) >= check.minBlur);
  }
  if (check.kind === "transform") {
    return matricesMatch(actual, computedTransform(check.expected));
  }
  return actual.toLowerCase() === String(check.expected).toLowerCase();
}

export function failedChecks(level) {
  const failures = [];

  for (const check of level.checks ?? []) {
    const element = document.querySelector(check.selector);
    if (!element) {
      failures.push(check.label ?? `Couldn't find ${check.selector}.`);
      continue;
    }
    if (!verifyCheck(element, check)) {
      failures.push(
        check.label ?? `${check.property} should be ${check.expected}.`,
      );
    }
  }

  return failures;
}
