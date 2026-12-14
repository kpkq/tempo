(() => {
  // Coordinates use the same scale in every lesson. The last two fields
  // mark a reference time and its label when it differs from now.
  const charts = {
    "Present Simple": ["I ", "swim", " every Monday.", "A habit", [36, 84, 180, 228]],
    "Past Simple": ["I ", "swam", " yesterday.", "Yesterday", [65]],
    "Future Simple": ["I ", "will swim", " tomorrow.", "Tomorrow", [199]],
    "Present Continuous": ["I ", "am swimming", " right now.", "In progress", [83, 181]],
    "Past Continuous": ["I ", "was swimming", " at 8 am yesterday.", "Swimming", [24, 108], 66, "8 am"],
    "Future Continuous": ["I ", "will be swimming", " at 8 am tomorrow.", "Swimming", [156, 240], 198, "8 am"],
    "Present Perfect": ["I ", "have finished", " my swim, so I can go home now.", "Finished", [54], 132],
    "Past Perfect": ["I ", "had finished", " my swim before the pool closed.", "Finished", [36], 96, "Closed"],
    "Future Perfect": ["I ", "will have finished", " my swim by noon tomorrow.", "Finished", [174], 236, "Noon"],
    "Present Perfect Continuous": ["I ", "have been swimming", " for an hour, and I’m still in the water.", "1 hour", [41, 132], 132],
    "Past Perfect Continuous": ["I ", "had been swimming", " for an hour when the pool closed.", "1 hour", [19, 96], 96, "Closed"],
    "Future Perfect Continuous": ["By noon tomorrow, I ", "will have been swimming", " for an hour.", "1 hour", [159, 236], 236, "Noon"]
  };

  function describeShape(points, ref) {
    const side = x => x === 132 ? "at Now" : x < 132 ? "before Now" : "after Now";
    if (points.length > 2) return "Four evenly spaced dots, two before and two after Now.";
    const end = points.at(-1);
    if (ref && ref === end) return "A dashed curve follows a bar up to a marker " + side(ref) + ".";
    if (ref && points.length === 1) return "A dashed curve joins a dot to a later marker " + side(ref) + ".";
    if (points.length === 2) return "A bar crosses a marker " + side(ref || 132) + ".";
    return "A single dot " + side(end) + ".";
  }

  window.timeline = function timeline(name, {challenge = false} = {}) {
    const figure = document.createElement("figure");
    figure.className = "tense-timeline";
    if (!Object.prototype.hasOwnProperty.call(charts, name)) return figure;

    const [before, verb, after, label, points, ref, refLabel] = charts[name];
    const start = points[0];
    const end = points[points.length - 1];
    const period = name.endsWith("Continuous");
    const perfect = name.includes("Perfect");
    const anchor = refLabel === "Closed" ? "the pool closed" : refLabel || "now";
    const description = perfect
      ? period ? `The bar shows one hour of swimming up to ${refLabel === "Closed" ? "closing time" : anchor}.`
        : `The swim ended before ${anchor}.`
      : period ? `The bar shows swimming in progress at the marked time (${anchor}).`
        : points.length > 1 ? "The dots show a regular habit before and after now."
          : `One swim ${label.toLowerCase()}.`;

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 264 96");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", challenge ? describeShape(points, ref) : `${name}. ${description}`);
    function draw(tag, attrs, content) {
      const el = document.createElementNS(svg.namespaceURI, tag);
      for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
      if (content) el.textContent = content;
      svg.append(el);
    }
    const text = (x, y, value, style = "") => draw("text", {x, y, class: style}, value);
    draw("path", {d: "M10 44H254 M249 40l5 4-5 4", class: "tt-axis"});
    draw("path", {d: "M132 28V70", class: "tt-now"});
    text(24, 87, "Past");
    text(132, 87, "Now", "tt-current");
    text(234, 87, "Future");
    if (perfect) {
      draw("path", {d: `M${start} 40 Q${(start + ref) / 2} 13 ${ref} 40`, class: "tt-link"});
    }
    if (period) {
      draw("rect", {x: start, y: 38, width: end - start, height: 12, rx: 6, class: "tt-period"});
    } else {
      for (const cx of points) draw("circle", {cx, cy: 44, r: 5.5, class: "tt-event"});
    }
    if (refLabel) {
      draw("path", {d: `M${ref} 33V55`, class: "tt-now"});
      if (!challenge) text(ref, 68, refLabel, "tt-current");
    }
    for (const cx of new Set([132, ref || 132])) {
      draw("circle", {cx, cy: 44, r: 4, class: "tt-pin"});
    }
    if (challenge) {
      figure.append(svg);
      return figure;
    }
    text((start + end) / 2, 17, label, "tt-label");
    const caption = document.createElement("figcaption");
    const emphasis = document.createElement("strong");
    emphasis.textContent = verb;
    caption.append(before, emphasis, after);
    figure.append(svg, caption);
    return figure;
  };
})();
