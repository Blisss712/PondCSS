import { Fragment, useLayoutEffect, useState } from "react";
import { colorFor } from "../data/levels";

// The layout inspectors read the browser's used geometry instead of the
// player's CSS, so what they paint is exactly what the browser laid out.

function lengthOf(value) {
  const amount = Number.parseFloat(value);
  return Number.isFinite(amount) ? amount : 0;
}

// Keep labels tidy instead of exposing floating-point dust.
function formatPx(value) {
  return `${Math.round(value * 10) / 10}px`;
}

// Positions are measured against the pond's padding box, which is also the
// containing block of every absolutely positioned overlay child.
function readBox(pond) {
  const rect = pond.getBoundingClientRect();
  const style = window.getComputedStyle(pond);
  const borderLeft = lengthOf(style.borderLeftWidth);
  const borderRight = lengthOf(style.borderRightWidth);
  const borderTop = lengthOf(style.borderTopWidth);
  const borderBottom = lengthOf(style.borderBottomWidth);
  const padLeft = lengthOf(style.paddingLeft);
  const padRight = lengthOf(style.paddingRight);
  const padTop = lengthOf(style.paddingTop);
  const padBottom = lengthOf(style.paddingBottom);

  return {
    style,
    rect,
    borderLeft,
    borderRight,
    borderTop,
    borderBottom,
    padLeft,
    padRight,
    padTop,
    padBottom,
    contentLeft: padLeft,
    contentTop: padTop,
    contentWidth: Math.max(
      0,
      rect.width - borderLeft - borderRight - padLeft - padRight,
    ),
    contentHeight: Math.max(
      0,
      rect.height - borderTop - borderBottom - padTop - padBottom,
    ),
  };
}

// The stage can be narrower than the water (levels with a max stage width), so
// anchor the legend and notice to the pond water instead of the stage to keep
// them off the frogs.
function overlayAnchors(pond, box) {
  const pondLeft = box.rect.left + box.borderLeft;
  const pondTop = box.rect.top + box.borderTop;
  const pondBottom = box.rect.bottom - box.borderBottom;
  const water = pond.closest(".pond-water");

  if (!water) {
    return {
      legend: { left: 8, bottom: 6 },
      notice: { top: 8, left: "50%" },
    };
  }

  const waterRect = water.getBoundingClientRect();
  return {
    legend: {
      left: Math.round(waterRect.left - pondLeft + 10),
      bottom: Math.round(pondBottom - waterRect.bottom + 8),
    },
    notice: {
      top: Math.round(waterRect.top - pondTop + 10),
      left: Math.round(waterRect.left + waterRect.width / 2 - pondLeft),
    },
  };
}

function readItems(pond, box) {
  return Array.from(pond.children)
    .filter((node) => node.classList?.contains("pond-item"))
    .map((node, index) => {
      const rect = node.getBoundingClientRect();
      return {
        node,
        index,
        left: rect.left - box.rect.left - box.borderLeft,
        top: rect.top - box.rect.top - box.borderTop,
        width: rect.width,
        height: rect.height,
      };
    });
}

// Computed grid templates arrive as used track sizes, e.g. "100px 100px".
// Line names can ride along in brackets, so tokenize outside of them.
function trackSizes(value) {
  if (!value || value === "none") return [];

  const tokens = [];
  let current = "";
  let depth = 0;

  for (const char of value) {
    if (char === "[" || char === "(") depth += 1;
    if (char === "]" || char === ")") depth = Math.max(0, depth - 1);

    if (/\s/.test(char) && depth === 0) {
      if (current) {
        tokens.push(current);
        current = "";
      }
      continue;
    }

    current += char;
  }

  if (current) tokens.push(current);

  return tokens
    .filter((token) => !(token.startsWith("[") && token.endsWith("]")))
    .map((token) => Number.parseFloat(token))
    .filter((amount) => Number.isFinite(amount));
}

// Only trust explicit px auto-track sizes. A computed "1fr" has not been
// resolved to pixels, so the remaining space has to be shared out instead.
function pxTrackSizes(value) {
  if (!value || value === "none" || value === "auto" || value === "normal") {
    return [];
  }

  return value
    .split(/\s+/)
    .filter((token) => /^-?\d*\.?\d+px$/.test(token))
    .map((token) => Number.parseFloat(token));
}

// justifyContent / alignContent decide where the track block sits and how
// leftover space joins the gaps. Mirror the browser's distribution.
function freeSpacePlan(alignment, count, free) {
  if (count < 1 || free <= 0.5) return { offset: 0, extra: 0 };

  switch (alignment) {
    case "space-between":
      return count > 1
        ? { offset: 0, extra: free / (count - 1) }
        : { offset: 0, extra: 0 };
    case "space-around":
      return { offset: free / count / 2, extra: free / count };
    case "space-evenly":
      return { offset: free / (count + 1), extra: free / (count + 1) };
    case "center":
    case "safe center":
      return { offset: free / 2, extra: 0 };
    case "end":
    case "flex-end":
    case "right":
    case "bottom":
      return { offset: free, extra: 0 };
    default:
      return { offset: 0, extra: 0 };
  }
}

function placeTracks(sizes, gap, extent, alignment) {
  const total = sizes.reduce((sum, size) => sum + size, 0);
  const free = extent - total - gap * Math.max(0, sizes.length - 1);
  const { offset, extra } = freeSpacePlan(alignment, sizes.length, free);
  const starts = [];
  let cursor = offset;

  for (const size of sizes) {
    starts.push(cursor);
    cursor += size + gap + extra;
  }

  return { starts, gap: gap + extra };
}

function autoTracks(value, count, available, gap) {
  const fixed = pxTrackSizes(value);

  if (fixed.length === 1) {
    return Array.from({ length: count }, () => fixed[0]);
  }
  if (fixed.length >= count) return fixed.slice(0, count);

  const share = Math.max(
    0,
    (available - gap * Math.max(0, count - 1)) / count,
  );
  return Array.from({ length: count }, () => share);
}

function parseAreas(value) {
  if (!value || value === "none") return null;

  const areas = [];
  const pattern = /"([^"]*)"/g;
  let match;

  while ((match = pattern.exec(value)) !== null) {
    const names = match[1].trim().split(/\s+/).filter(Boolean);
    if (names.length) areas.push(names);
  }

  return areas.length ? areas : null;
}

function readGridModel(pond, itemCount) {
  const box = readBox(pond);
  const style = box.style;
  const display = style.display || "";

  if (!display.includes("grid")) {
    return { isGrid: false, display, ...overlayAnchors(pond, box) };
  }

  const colGap = lengthOf(style.columnGap);
  const rowGap = lengthOf(style.rowGap);
  const flowColumn = /column/.test(style.gridAutoFlow || "");

  let columns = trackSizes(style.gridTemplateColumns);
  let rows = trackSizes(style.gridTemplateRows);

  // Auto-generated tracks (for example with grid-auto-flow: column) can be
  // missing from the computed template. Derive how many exist from the flow
  // direction, then either honor a fixed auto size or share the space out.
  if (!columns.length) {
    const count = flowColumn
      ? Math.max(1, Math.ceil(itemCount / Math.max(1, rows.length)))
      : 1;
    columns = autoTracks(
      style.gridAutoColumns,
      count,
      box.contentWidth,
      colGap,
    );
  }

  if (!rows.length) {
    const count = flowColumn
      ? 1
      : Math.max(1, Math.ceil(itemCount / Math.max(1, columns.length)));
    rows = autoTracks(style.gridAutoRows, count, box.contentHeight, rowGap);
  }

  const columnLayout = placeTracks(
    columns,
    colGap,
    box.contentWidth,
    style.justifyContent,
  );
  const rowLayout = placeTracks(
    rows,
    rowGap,
    box.contentHeight,
    style.alignContent,
  );

  const colLines = columns.map(
    (_, index) => box.contentLeft + columnLayout.starts[index],
  );
  colLines.push(
    box.contentLeft +
      columnLayout.starts[columns.length - 1] +
      columns[columns.length - 1],
  );

  const rowLines = rows.map(
    (_, index) => box.contentTop + rowLayout.starts[index],
  );
  rowLines.push(
    box.contentTop +
      rowLayout.starts[rows.length - 1] +
      rows[rows.length - 1],
  );

  return {
    isGrid: true,
    display,
    flow: style.gridAutoFlow || "",
    columns,
    rows,
    colGap,
    rowGap,
    colLines,
    rowLines,
    gridLeft: colLines[0],
    gridTop: rowLines[0],
    gridWidth: colLines[colLines.length - 1] - colLines[0],
    gridHeight: rowLines[rowLines.length - 1] - rowLines[0],
    areas: parseAreas(style.gridTemplateAreas),
    ...overlayAnchors(pond, box),
  };
}

// Wrapped flex items belong to one line when their cross-axis intervals
// overlap. That holds for start, center, and end alignment.
function groupFlexLines(items, row) {
  const sorted = [...items].sort((a, b) =>
    row ? a.top - b.top : a.left - b.left,
  );
  const lines = [];

  for (const item of sorted) {
    const start = row ? item.top : item.left;
    const end = row ? item.top + item.height : item.left + item.width;
    const line = lines.find((candidate) => {
      const overlap =
        Math.min(candidate.end, end) - Math.max(candidate.start, start);
      const smallest = Math.min(candidate.end - candidate.start, end - start);
      return overlap > smallest * 0.5;
    });

    if (line) {
      line.start = Math.min(line.start, start);
      line.end = Math.max(line.end, end);
      line.items.push(item);
    } else {
      lines.push({ start, end, items: [item] });
    }
  }

  for (const line of lines) {
    line.items.sort((a, b) => (row ? a.left - b.left : a.top - b.top));
  }

  return lines;
}

function readFlexModel(pond) {
  const box = readBox(pond);
  const style = box.style;
  const display = style.display || "";

  if (!display.includes("flex")) {
    return { isFlex: false, display, ...overlayAnchors(pond, box) };
  }

  const direction = style.flexDirection || "row";
  const row = direction.startsWith("row");
  const reverse = direction.endsWith("reverse");
  const wrap = style.flexWrap || "nowrap";
  const mainGap = row ? lengthOf(style.columnGap) : lengthOf(style.rowGap);
  const crossGap = row ? lengthOf(style.rowGap) : lengthOf(style.columnGap);
  const items = readItems(pond, box);
  const lines = groupFlexLines(items, row);

  // Number items the way they read on screen, line by line.
  let badge = 0;
  for (const line of lines) {
    for (const item of line.items) {
      badge += 1;
      item.badge = badge;
    }
  }

  return {
    isFlex: true,
    display,
    direction,
    row,
    reverse,
    wrap,
    mainGap,
    crossGap,
    lines,
    content: {
      left: box.contentLeft,
      top: box.contentTop,
      width: box.contentWidth,
      height: box.contentHeight,
    },
    justify: style.justifyContent,
    alignItems: style.alignItems,
    alignContent: style.alignContent,
    ...overlayAnchors(pond, box),
  };
}

// The persistent "space" highlight: one frog's occupied area, measured from
// the browser's used layout so grid spans and flex slots read truthfully even
// when the frog itself is painted smaller than the space it owns.

function itemElement(pond, color) {
  return Array.from(pond.children).find(
    (node) =>
      node.classList?.contains("pond-item") &&
      node.classList.contains(`frog-${color}`),
  );
}

function pondItems(pond) {
  return Array.from(pond.children).filter((node) =>
    node.classList?.contains("pond-item"),
  );
}

function lineIndex(value, lineCount) {
  const text = String(value ?? "").trim();
  if (!/^[+-]?\d+$/.test(text)) return null;

  const line = Number.parseInt(text, 10);
  if (line === 0) return null;
  return line > 0 ? line - 1 : lineCount + line;
}

function spanCount(value) {
  const match = /^span\s+(\d+)$/i.exec(String(value ?? "").trim());
  return match ? Number.parseInt(match[1], 10) : null;
}

// Resolve grid-column/row start and end into track indexes. `span` and auto
// placement have no used line in the computed style, so callers fall back to
// the cells the item's box actually covers.
function resolveAxis(startValue, endValue, lineCount) {
  const startSpan = spanCount(startValue);
  const endSpan = spanCount(endValue);
  let start = startSpan === null ? lineIndex(startValue, lineCount) : null;
  let end = endSpan === null ? lineIndex(endValue, lineCount) : null;

  if (startSpan !== null) {
    if (end === null) return null;
    start = end - startSpan;
  }

  if (endSpan !== null) {
    if (start === null) return null;
    end = start + endSpan;
  }

  if (start === null || end === null) return null;

  start = Math.max(0, Math.min(lineCount - 1, start));
  end = Math.max(0, Math.min(lineCount - 1, end));
  if (end <= start) return null;
  return { start, end };
}

function cellsForRect(start, end, lines) {
  let first = -1;
  let last = -1;

  for (let index = 0; index < lines.length - 1; index += 1) {
    const overlap =
      Math.min(end, lines[index + 1]) - Math.max(start, lines[index]);
    if (overlap > 0.5) {
      if (first < 0) first = index;
      last = index;
    }
  }

  if (first < 0) return null;
  return { start: first, end: last + 1 };
}

function areaBounds(areas, name) {
  const target = String(name ?? "").trim();
  if (!areas || !target) return null;
  if (
    target === "auto" ||
    /^[+-]?\d+$/.test(target) ||
    spanCount(target) !== null
  ) {
    return null;
  }

  let rowStart = Infinity;
  let rowEnd = -1;
  let colStart = Infinity;
  let colEnd = -1;

  areas.forEach((names, row) => {
    names.forEach((cell, column) => {
      if (cell !== target) return;
      rowStart = Math.min(rowStart, row);
      rowEnd = Math.max(rowEnd, row + 1);
      colStart = Math.min(colStart, column);
      colEnd = Math.max(colEnd, column + 1);
    });
  });

  if (rowEnd < 0) return null;
  return { rowStart, rowEnd, colStart, colEnd };
}

function axisLabel(startValue, endValue, range) {
  const start = String(startValue ?? "").trim();
  const end = String(endValue ?? "").trim();
  if (/^(auto|span\b)/i.test(start) || /^(auto|span\b)/i.test(end)) {
    return `${range.start + 1} / ${range.end + 1}`;
  }
  return `${start} / ${end}`;
}

function parseAxisPlacement(startValue, endValue, lineCount) {
  const startSpan = spanCount(startValue);
  const endSpan = spanCount(endValue);
  const startLine = lineIndex(startValue, lineCount);
  const endLine = lineIndex(endValue, lineCount);

  if (startLine !== null && endLine !== null) {
    return {
      line: Math.min(startLine, endLine),
      span: Math.max(1, Math.abs(endLine - startLine)),
      definite: true,
    };
  }
  if (startLine !== null) {
    const span = endSpan ?? 1;
    return { line: startLine, span: Math.max(1, span), definite: true };
  }
  if (endLine !== null) {
    const span = startSpan ?? 1;
    return {
      line: Math.max(0, endLine - Math.max(1, span)),
      span: Math.max(1, span),
      definite: true,
    };
  }
  if (startSpan !== null) return { line: null, span: startSpan, definite: false };
  if (endSpan !== null) return { line: null, span: endSpan, definite: false };
  return { line: null, span: 1, definite: false };
}

// Read one item's placement into grid axes, honoring named template areas.
function readItemPlacement(node, model) {
  const computed = window.getComputedStyle(node);
  const named = areaBounds(model.areas, computed.gridColumnStart);

  if (named) {
    return {
      areaName: String(computed.gridColumnStart).trim(),
      col: {
        line: named.colStart,
        span: named.colEnd - named.colStart,
        definite: true,
      },
      row: {
        line: named.rowStart,
        span: named.rowEnd - named.rowStart,
        definite: true,
      },
    };
  }

  return {
    areaName: null,
    col: parseAxisPlacement(
      computed.gridColumnStart,
      computed.gridColumnEnd,
      model.colLines.length,
    ),
    row: parseAxisPlacement(
      computed.gridRowStart,
      computed.gridRowEnd,
      model.rowLines.length,
    ),
  };
}

// Mirror CSS grid auto-placement for the pond's items. Computed styles keep
// `auto` and `span` unresolved, yet the highlight needs the real cells an item
// lands in, so resolve placement the same way the browser lays it out.
function placeGridItems(nodes, model) {
  const colCount = model.columns.length;
  const rowCount = model.rows.length;
  if (!colCount || !rowCount) return [];

  const flowColumn = /column/.test(model.flow || "");
  const dense = /dense/.test(model.flow || "");
  const fastCount = flowColumn ? rowCount : colCount;
  const slowCount = flowColumn ? colCount : rowCount;

  const entries = nodes.map((node) => {
    const placement = readItemPlacement(node, model);
    const slow = flowColumn ? placement.col : placement.row;
    const fast = flowColumn ? placement.row : placement.col;
    return { node, placement, slow, fast, spot: null };
  });

  const occupied = Array.from({ length: slowCount }, () =>
    Array(fastCount).fill(false),
  );

  function withinBounds(slowStart, fastStart, slowSpan, fastSpan) {
    return (
      slowStart >= 0 &&
      fastStart >= 0 &&
      slowStart + slowSpan <= slowCount &&
      fastStart + fastSpan <= fastCount
    );
  }

  function fits(slowStart, fastStart, slowSpan, fastSpan) {
    if (!withinBounds(slowStart, fastStart, slowSpan, fastSpan)) return false;
    for (let s = slowStart; s < slowStart + slowSpan; s += 1) {
      for (let f = fastStart; f < fastStart + fastSpan; f += 1) {
        if (occupied[s][f]) return false;
      }
    }
    return true;
  }

  function occupy(slowStart, fastStart, slowSpan, fastSpan) {
    for (let s = slowStart; s < slowStart + slowSpan; s += 1) {
      for (let f = fastStart; f < fastStart + fastSpan; f += 1) {
        occupied[s][f] = true;
      }
    }
  }

  function place(entry, slowStart, fastStart) {
    entry.spot = {
      slowStart,
      fastStart,
      slowSpan: entry.slow.span,
      fastSpan: entry.fast.span,
    };
    occupy(slowStart, fastStart, entry.slow.span, entry.fast.span);
  }

  // Definite in both axes: place as written, overlaps included.
  for (const entry of entries) {
    if (!entry.slow.definite || !entry.fast.definite) continue;
    if (
      !withinBounds(
        entry.slow.line,
        entry.fast.line,
        entry.slow.span,
        entry.fast.span,
      )
    ) {
      continue;
    }
    place(entry, entry.slow.line, entry.fast.line);
  }

  // Definite on the line axis with auto placement on the other axis.
  const lineCursor = Array(slowCount).fill(0);
  for (const entry of entries) {
    if (entry.spot || !entry.slow.definite || entry.fast.definite) continue;
    const slowStart = entry.slow.line;
    const slowSpan = entry.slow.span;
    const fastSpan = entry.fast.span;
    if (slowSpan > slowCount || fastSpan > fastCount) continue;
    let fastStart = lineCursor[slowStart] ?? 0;
    while (
      fastStart + fastSpan <= fastCount &&
      !fits(slowStart, fastStart, slowSpan, fastSpan)
    ) {
      fastStart += 1;
    }
    if (fastStart + fastSpan > fastCount) continue;
    place(entry, slowStart, fastStart);
    lineCursor[slowStart] = fastStart + fastSpan;
  }

  // Remaining auto-placed items travel along the flow axis.
  let cursor = { slow: 0, fast: 0 };
  for (const entry of entries) {
    if (entry.spot || entry.slow.definite) continue;

    const slowSpan = entry.slow.span;
    const fastSpan = entry.fast.span;
    if (slowSpan > slowCount || fastSpan > fastCount) continue;

    if (entry.fast.definite) {
      if (entry.fast.line < cursor.fast) cursor.slow += 1;
      cursor.fast = entry.fast.line;
      let slowStart = Math.max(0, cursor.slow);
      while (
        slowStart + slowSpan <= slowCount &&
        !fits(slowStart, entry.fast.line, slowSpan, fastSpan)
      ) {
        slowStart += 1;
      }
      if (slowStart + slowSpan > slowCount) continue;
      place(entry, slowStart, entry.fast.line);
      cursor.slow = slowStart;
      cursor.fast = entry.fast.line + fastSpan;
    } else {
      let slowStart = cursor.slow;
      let fastStart = cursor.fast;
      let found = false;
      const limit = (slowCount + 2) * (fastCount + 2);

      for (let guard = 0; guard < limit; guard += 1) {
        if (slowStart + slowSpan > slowCount) break;
        if (fastStart + fastSpan > fastCount) {
          slowStart += 1;
          fastStart = 0;
          continue;
        }
        if (fits(slowStart, fastStart, slowSpan, fastSpan)) {
          found = true;
          break;
        }
        fastStart += 1;
      }

      if (!found) continue;
      place(entry, slowStart, fastStart);
      cursor = { slow: slowStart, fast: fastStart + fastSpan };
    }

    if (dense) cursor = { slow: 0, fast: 0 };
  }

  return entries.map((entry) => {
    if (!entry.spot) {
      return { node: entry.node, placement: entry.placement, spot: null };
    }
    const { slowStart, fastStart, slowSpan, fastSpan } = entry.spot;
    return {
      node: entry.node,
      placement: entry.placement,
      spot: flowColumn
        ? {
            col: { start: slowStart, end: slowStart + slowSpan },
            row: { start: fastStart, end: fastStart + fastSpan },
          }
        : {
            row: { start: slowStart, end: slowStart + slowSpan },
            col: { start: fastStart, end: fastStart + fastSpan },
          },
    };
  });
}

function readGridSpace(node, item, model, nodes) {
  const computed = window.getComputedStyle(node);
  const columnLines = model.colLines;
  const rowLines = model.rowLines;
  const placed = placeGridItems(nodes, model).find(
    (candidate) => candidate.node === node,
  );

  let columns = placed?.spot?.col ?? null;
  let rows = placed?.spot?.row ?? null;

  // When auto-placement cannot be resolved (for example on an implicit track
  // we could not measure), fall back to the cells the painted box covers.
  if (!columns) {
    columns =
      resolveAxis(
        computed.gridColumnStart,
        computed.gridColumnEnd,
        columnLines.length,
      ) ?? cellsForRect(item.left, item.left + item.width, columnLines);
  }
  if (!rows) {
    rows =
      resolveAxis(computed.gridRowStart, computed.gridRowEnd, rowLines.length) ??
      cellsForRect(item.top, item.top + item.height, rowLines);
  }

  if (
    !columns ||
    !rows ||
    columns.end > columnLines.length - 1 ||
    rows.end > rowLines.length - 1
  ) {
    return null;
  }

  const areaName = placed?.placement?.areaName ?? null;
  const colLabel = axisLabel(
    computed.gridColumnStart,
    computed.gridColumnEnd,
    columns,
  );
  const rowLabel = axisLabel(computed.gridRowStart, computed.gridRowEnd, rows);

  const left = columnLines[columns.start];
  const top = rowLines[rows.start];

  return {
    left,
    top,
    width: columnLines[columns.end] - left,
    height: rowLines[rows.end] - top,
    colLabel,
    rowLabel,
    colSpan: columns.end - columns.start,
    rowSpan: rows.end - rows.start,
    areaName,
  };
}

function readFlexSpace(node, item) {
  const computed = window.getComputedStyle(node);
  const [top, right, bottom, left] = [
    computed.marginTop,
    computed.marginRight,
    computed.marginBottom,
    computed.marginLeft,
  ].map((value) => (value === "auto" ? 0 : lengthOf(value)));
  const direction = computed.flexDirection || "row";
  const row = direction.startsWith("row");

  return {
    left: item.left - left,
    top: item.top - top,
    width: item.width + left + right,
    height: item.height + top + bottom,
    direction,
    mainSize: row ? item.width + left + right : item.height + top + bottom,
  };
}

function readItemSpace(pond, color) {
  const node = itemElement(pond, color);
  if (!node) return null;

  const box = readBox(pond);
  const rect = node.getBoundingClientRect();
  const item = {
    left: rect.left - box.rect.left - box.borderLeft,
    top: rect.top - box.rect.top - box.borderTop,
    width: rect.width,
    height: rect.height,
  };
  const display = box.style.display || "";

  if (display.includes("grid")) {
    const nodes = pondItems(pond);
    const grid = readGridModel(pond, nodes.length);
    if (grid.isGrid) {
      const space = readGridSpace(node, item, grid, nodes);
      if (space) return { mode: "grid", color, ...space };
    }
  }

  if (display.includes("flex")) {
    return { mode: "flex", color, ...readFlexSpace(node, item) };
  }

  return { mode: "box", color, display, ...item };
}

function useMeasuredModel(pondRef, revision, readModel, extra) {
  const [model, setModel] = useState(null);

  useLayoutEffect(() => {
    const pond = pondRef.current;
    if (!pond) return undefined;

    function measure() {
      setModel(readModel(pond));
    }

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(pond);
    for (const child of pond.children) {
      if (child.classList?.contains("pond-item")) observer.observe(child);
    }
    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
    // readModel is a fresh closure each render, so only the inputs that change
    // the layout should re-measure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pondRef, revision, extra]);

  return model;
}

function InspectorNotice({ mode, placement, children }) {
  return (
    <div
      className={`layout-inspector layout-inspector--${mode}`}
      aria-hidden="true"
    >
      <span className="layout-inspector__notice" style={placement}>
        {children}
      </span>
    </div>
  );
}

export function GridInspector({ pondRef, itemCount, revision }) {
  const model = useMeasuredModel(
    pondRef,
    revision,
    (pond) => readGridModel(pond, itemCount),
    itemCount,
  );

  if (!model) return null;

  if (!model.isGrid) {
    return (
      <InspectorNotice mode="grid" placement={model.notice}>
        Not a grid yet · set <code>display: grid</code> on <code>#pond</code>
      </InspectorNotice>
    );
  }

  const { columns, rows, colLines, rowLines, colGap, rowGap } = model;

  return (
    <div className="layout-inspector layout-inspector--grid" aria-hidden="true">
      <span
        className="grid-inspector__bounds"
        style={{
          left: model.gridLeft,
          top: model.gridTop,
          width: model.gridWidth,
          height: model.gridHeight,
        }}
      />

      {columns.slice(0, -1).map((size, index) => {
        const left = colLines[index] + size;
        const width = colLines[index + 1] - left;
        if (width < 1.5) return null;
        return (
          <span
            key={`col-gap-${index}`}
            className="grid-inspector__gap"
            style={{
              left,
              top: model.gridTop,
              width,
              height: model.gridHeight,
            }}
          />
        );
      })}

      {rows.slice(0, -1).map((size, index) => {
        const top = rowLines[index] + size;
        const height = rowLines[index + 1] - top;
        if (height < 1.5) return null;
        return (
          <span
            key={`row-gap-${index}`}
            className="grid-inspector__gap"
            style={{
              top,
              left: model.gridLeft,
              width: model.gridWidth,
              height,
            }}
          />
        );
      })}

      {colLines.map((x, index) => (
        <Fragment key={`col-line-${index}`}>
          <span
            className="grid-inspector__line grid-inspector__line--v"
            style={{ left: x, top: model.gridTop, height: model.gridHeight }}
          />
          <span
            className="grid-inspector__number"
            style={{ left: x, top: model.gridTop }}
          >
            {index + 1}
          </span>
          <span
            className="grid-inspector__number grid-inspector__number--bottom"
            style={{ left: x, top: model.gridTop + model.gridHeight }}
          >
            {index - colLines.length}
          </span>
        </Fragment>
      ))}

      {rowLines.map((y, index) => (
        <Fragment key={`row-line-${index}`}>
          <span
            className="grid-inspector__line grid-inspector__line--h"
            style={{ top: y, left: model.gridLeft, width: model.gridWidth }}
          />
          <span
            className="grid-inspector__number grid-inspector__number--left"
            style={{ left: model.gridLeft, top: y }}
          >
            {index + 1}
          </span>
          <span
            className="grid-inspector__number grid-inspector__number--right"
            style={{ left: model.gridLeft + model.gridWidth, top: y }}
          >
            {index - rowLines.length}
          </span>
        </Fragment>
      ))}

      {columns.map((size, index) =>
        size >= 30 ? (
          <span
            key={`col-size-${index}`}
            className="grid-inspector__track"
            style={{ left: colLines[index] + size / 2, top: model.gridTop + 4 }}
          >
            {formatPx(size)}
          </span>
        ) : null,
      )}

      {rows.map((size, index) =>
        size >= 16 && model.gridWidth >= 36 ? (
          <span
            key={`row-size-${index}`}
            className="grid-inspector__track grid-inspector__track--row"
            style={{ left: model.gridLeft + 4, top: rowLines[index] + size / 2 }}
          >
            {formatPx(size)}
          </span>
        ) : null,
      )}

      {model.areas?.map((names, rowIndex) =>
        names.map((name, columnIndex) => {
          const width = columns[columnIndex];
          const height = rows[rowIndex];
          if (!name || name === "." || !width || !height) return null;
          if (width < 26 || height < 16) return null;
          return (
            <span
              key={`area-${rowIndex}-${columnIndex}`}
              className="grid-inspector__area"
              style={{
                left: colLines[columnIndex] + width / 2,
                top: rowLines[rowIndex] + height / 2,
              }}
            >
              {name}
            </span>
          );
        }),
      )}

      <div className="layout-inspector__legend" style={model.legend}>
        <span className="layout-inspector__legend-title">grid</span>
        <span className="layout-inspector__legend-row">
          <span className="layout-inspector__legend-key">tracks</span>
          <b>
            {columns.length} × {rows.length}
          </b>
        </span>
        {(colGap > 0 || rowGap > 0) && (
          <span className="layout-inspector__legend-row">
            <span className="layout-inspector__legend-key">gap</span>
            <b>
              {colGap === rowGap
                ? formatPx(colGap)
                : `${formatPx(rowGap)} / ${formatPx(colGap)}`}
            </b>
          </span>
        )}
      </div>
    </div>
  );
}

// Always-on highlight for the frog whose swatch is active. Unlike the
// momentary inspectors it is never tied to a hold gesture, so it stays painted
// through peek, inspect, grid and flex modes.
export function ItemSpaceOverlay({
  pondRef,
  color,
  revision,
  compact = false,
  flip = false,
}) {
  const model = useMeasuredModel(
    pondRef,
    revision,
    (pond) => readItemSpace(pond, color),
    color,
  );

  if (!model) return null;

  const palette = colorFor(color);
  const size = `${formatPx(model.width)} × ${formatPx(model.height)}`;
  const compactSize = `${Math.round(model.width)}×${Math.round(model.height)}px`;
  const cells = `${model.colSpan}×${model.rowSpan} cell${
    model.colSpan * model.rowSpan === 1 ? "" : "s"
  }`;
  let title = `${palette.label} · ${compact ? compactSize : "box"}`;
  let detail = size;

  if (model.mode === "grid") {
    title = compact
      ? `${palette.label} ${model.colSpan}×${model.rowSpan}`
      : `${palette.label} · ${cells}`;
    detail = model.areaName
      ? `area ${model.areaName} · ${size}`
      : `col ${model.colLabel} · row ${model.rowLabel} · ${size}`;
  } else if (model.mode === "flex") {
    title = compact
      ? `${palette.label} ${compactSize}`
      : `${palette.label} · flex item`;
    detail = `flex ${model.direction} · main ${formatPx(model.mainSize)} · ${size}`;
  }

  const labelStyle = flip
    ? {
        left: model.left + model.width - 4,
        top: model.top + model.height - 4,
        transform: "translate(-100%, -100%)",
      }
    : { left: model.left + 4, top: model.top + 4 };

  return (
    <div
      className={`layout-inspector layout-inspector--space ${
        compact ? "layout-inspector--space-compact" : ""
      }`}
      style={{ "--space-ink": palette.base, "--space-glow": palette.glow }}
      aria-hidden="true"
    >
      <span
        className="space-inspector__fill"
        style={{
          left: model.left,
          top: model.top,
          width: model.width,
          height: model.height,
        }}
      />
      <span
        className={`space-inspector__label ${
          compact ? "space-inspector__label--compact" : ""
        }`}
        style={labelStyle}
      >
        <span className="space-inspector__title">{title}</span>
        {!compact && <span className="space-inspector__detail">{detail}</span>}
      </span>
    </div>
  );
}

export function FlexInspector({ pondRef, revision }) {
  const model = useMeasuredModel(pondRef, revision, readFlexModel);

  if (!model) return null;

  if (!model.isFlex) {
    return (
      <InspectorNotice mode="flex" placement={model.notice}>
        Not a flex container yet · set <code>display: flex</code> on{" "}
        <code>#pond</code>
      </InspectorNotice>
    );
  }

  const { row, reverse } = model;
  const mainArrow = row ? (reverse ? "←" : "→") : reverse ? "↑" : "↓";
  const crossArrow = row ? "↓" : "→";

  const legendRows = [
    ["axes", `main ${mainArrow} · cross ${crossArrow}`],
    ["direction", model.direction],
    ["justify", model.justify],
    ["align", model.alignItems],
  ];
  if (model.wrap !== "nowrap") {
    legendRows.push(["wrap", model.wrap]);
    if (model.alignContent && model.alignContent !== "normal") {
      legendRows.push(["content", model.alignContent]);
    }
  }
  if (model.mainGap > 0 || model.crossGap > 0) {
    legendRows.push([
      "gap",
      model.mainGap === model.crossGap
        ? formatPx(model.mainGap)
        : `${formatPx(model.crossGap)} / ${formatPx(model.mainGap)}`,
    ]);
  }

  return (
    <div className="layout-inspector layout-inspector--flex" aria-hidden="true">
      <span
        className="flex-inspector__bounds"
        style={{
          left: model.content.left,
          top: model.content.top,
          width: model.content.width,
          height: model.content.height,
        }}
      />

      {model.lines.map((line, lineIndex) => {
        const items = [...line.items].sort((a, b) =>
          row ? a.left - b.left : a.top - b.top,
        );
        const mainStart = row ? model.content.left : model.content.top;
        const mainEnd = row
          ? model.content.left + model.content.width
          : model.content.top + model.content.height;
        const bands = [];
        let cursor = mainStart;

        for (const item of items) {
          const start = row ? item.left : item.top;
          const end = row ? item.left + item.width : item.top + item.height;
          if (start - cursor > 1.5) bands.push([cursor, start]);
          cursor = Math.max(cursor, end);
        }

        if (mainEnd - cursor > 1.5) bands.push([cursor, mainEnd]);

        return bands.map(([start, end], bandIndex) => {
          const length = end - start;
          const style = row
            ? {
                left: start,
                top: line.start,
                width: length,
                height: line.end - line.start,
              }
            : {
                left: line.start,
                top: start,
                width: line.end - line.start,
                height: length,
              };

          return (
            <span
              key={`space-${lineIndex}-${bandIndex}`}
              className="flex-inspector__space"
              style={style}
            >
              {length >= 16 && (
                <span className="flex-inspector__space-label">
                  {formatPx(length)}
                </span>
              )}
            </span>
          );
        });
      })}

      {model.lines.map((line) =>
        line.items.map((item) => (
          <Fragment key={`item-${item.index}`}>
            <span
              className="flex-inspector__item"
              style={{
                left: item.left,
                top: item.top,
                width: item.width,
                height: item.height,
              }}
            />
            <span
              className="flex-inspector__badge"
              style={{ left: item.left + 3, top: item.top + 3 }}
            >
              {item.badge}
            </span>
          </Fragment>
        )),
      )}

      <div className="layout-inspector__legend" style={model.legend}>
        <span className="layout-inspector__legend-title">flex</span>
        {legendRows.map(([key, value]) => (
          <span key={key} className="layout-inspector__legend-row">
            <span className="layout-inspector__legend-key">{key}</span>
            <b>{value}</b>
          </span>
        ))}
      </div>
    </div>
  );
}
