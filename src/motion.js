// Movement. A picture either moves by itself (CSS inside the SVG) or stands still at one moment. Both come from the
// same keys, so a still picture is exactly one frame of the moving one.
const num = (n) => String(Math.round(n * 1000) / 1000);
const transform = ({ x = 0, y = 0, s = 1, sx = 1, sy = 1, r = 0 }, unit) =>
  `translate(${num(x)}${unit},${num(y)}${unit}) rotate(${num(r)}${unit && "deg"}) scale(${num(s * sx)},${num(s * sy)})`;
const smooth = (k) => k * k * (3 - 2 * k);
const NAMES = { x: 0, y: 0, s: 1, sx: 1, sy: 1, r: 0, o: 1 };

function between(keys, at, ease) {
  const i = keys.findIndex(([t]) => t >= at);
  if (i < 1) {
    return i === 0 ? keys[0][1] : keys.at(-1)[1];
  }
  const [[t0, a], [t1, b]] = [keys[i - 1], keys[i]];
  const k = t1 === t0 ? 1 : (at - t0) / (t1 - t0);
  const e = ease ? smooth(k) : k;
  return Object.fromEntries(
    Object.entries(NAMES).map(([n, d]) => [n, (a[n] ?? d) + ((b[n] ?? d) - (a[n] ?? d)) * e]),
  );
}

// total: the length of the film. moment: a time in seconds for a still picture, or null for a moving one.
export function motion(total, moment = null, id = "s") {
  const css = new Map();
  const rule = (body, use) => {
    if (!css.has(body)) {
      css.set(body, `${id}${css.size.toString(36)}`);
    }
    const name = css.get(body);
    return { name, use: `${name} ${use}` };
  };
  const frames = (keys, over) =>
    keys
      .map(([t, k]) => {
        const move = Object.keys(k).some((n) => n !== "o") ? `transform:${transform(k, "px")};` : "";
        return `${num((t / over) * 100)}%{${move}${"o" in k ? `opacity:${num(k.o)}` : ""}}`;
      })
      .join("");
  const still = (state, inner) =>
    `<g transform="${transform(state, "")}"${state.o !== undefined && state.o !== 1 ? ` opacity="${num(state.o)}"` : ""}>${inner}</g>`;
  const rules = [];
  const play = (keys, over, ease, inner, delay = 0) => {
    const r = rule(frames(keys, over), "");
    const timing = `${num(over)}s ${ease ? "cubic-bezier(.3333,0,.6667,1)" : "linear"} ${delay ? `${num(-delay)}s ` : ""}infinite`;
    const cls = `${r.name}${rules.length}`;
    const same = rules.find((x) => x.timing === timing && x.name === r.name);
    if (!same) {
      rules.push({ cls, timing, name: r.name });
    }
    return `<g class="${same?.cls ?? cls}">${inner}</g>`;
  };
  return {
    // goes round and round: a flame, a wave, a leg
    loop(sec, keys, inner, delay = 0, even = false) {
      return moment === null
        ? play(
            keys.map(([t, k]) => [t * sec, k]),
            sec,
            !even,
            inner,
            delay,
          )
        : still(
            between(
              keys.map(([t, k]) => [t * sec, k]),
              (moment + delay) % sec,
              !even,
            ),
            inner,
          );
    },
    // happens once, at a time of the film: the camera, or somebody who crosses the picture
    along(keys, inner, ease = true) {
      const all = [
        ...(keys[0][0] > 0 ? [[0, keys[0][1]]] : []),
        ...keys,
        ...(keys.at(-1)[0] < total ? [[total, keys.at(-1)[1]]] : []),
      ];
      return moment === null ? play(all, total, ease, inner) : still(between(all, moment, ease), inner);
    },
    // is only there from one moment to another
    during(from, to, inner) {
      if (moment !== null) {
        return moment >= from && (moment < to || to >= total) ? `<g>${inner}</g>` : "";
      }
      if (from <= 0 && to >= total) {
        return `<g>${inner}</g>`;
      }
      const p = (t) => num((t / total) * 100);
      const body = `${from > 0 ? "0%{visibility:hidden}" : ""}${p(from)}%{visibility:visible}${to < total ? `${p(to)}%{visibility:hidden}` : ""}100%{visibility:${to < total ? "hidden" : "visible"}}`;
      const r = rule(body, "");
      rules.push({ cls: `${r.name}v`, timing: `${num(total)}s step-end infinite`, name: r.name });
      return `<g class="${r.name}v">${inner}</g>`;
    },
    css() {
      const names = [...css].map(([body, name]) => `@keyframes ${name}{${body}}`).join("");
      const uses = rules.map((x) => `.${x.cls}{animation:${x.name} ${x.timing}}`).join("");
      return names + uses;
    },
  };
}
