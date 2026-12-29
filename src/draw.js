// From a film to one SVG: moving, still, or a sheet with every shot.
import { COLOURS, lightOf, mix } from "./colour.js";
import { motion } from "./motion.js";
import { SHAPES } from "./parse.js";
import { person } from "./person.js";
import { PLACES, sky, weather } from "./places.js";
import { THINGS } from "./things/index.js";

const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const POSES = { walk: "walk", run: "run", sit: "sit", wave: "wave", sleep: "sleep" };
const SPEED = { walk: 26, run: 60, go: 46 };

// Who stands where. Everything that goes together (a cup on a table, a man in a boat) becomes one group.
function arrange(shot) {
  const groups = [];
  const behind = [];
  const above = [];
  const list = shot.cast.map((x) => ({ ...x, it: x.kind === "thing" ? THINGS[x.id] : null }));
  for (const x of list) {
    const previous = groups.at(-1);
    if (x.it?.sky) {
      above.push(x);
    } else if (
      x.it &&
      ["on", "in"].includes(x.prep) &&
      previous &&
      !previous.carrier &&
      (x.it.top || x.it.seat || x.it.ride)
    ) {
      previous.carrier = x;
    } else if (x.it && (x.it.big || x.it.back) && groups.length) {
      behind.push(x);
    } else {
      for (let i = 0; i < Math.min(x.count, 5); i++) {
        // a group of people is not five times the same man
        const other = { boy: "girl", girl: "boy", man: "man", person: i % 3 === 1 ? "woman" : "man" }[x.id];
        groups.push({ who: x.mixed && i % 2 && other ? { ...x, id: other } : x, variant: i, source: x });
      }
    }
  }
  // a house that comes first in the text stands behind the person that comes later
  if (groups.length > 1 && groups[0].who.it?.big && groups.some((g) => g.who.kind === "person")) {
    behind.push(groups.shift().who);
  }
  // small things do not lie on the floor
  if (
    groups.length === 1 &&
    groups[0].who.it?.h < 30 &&
    !groups[0].carrier &&
    !groups[0].who.it.ride &&
    ["room", "studio"].includes(shot.place) &&
    !["ball", "fish"].includes(groups[0].who.id)
  ) {
    groups[0].carrier = { kind: "thing", id: "table", count: 1, it: THINGS.table };
  }
  return { groups, behind, above };
}

function tools(light, move, moving, id) {
  const hue = (name) => COLOURS[name] ?? name;
  const tone = (c, k = 1) => light.lit(c, k);
  const flame = (x, y, s, delay = 0) =>
    `<g transform="translate(${x} ${y}) scale(${s})">${move.loop(
      0.8,
      [
        [0, { sy: 1, sx: 1 }],
        [0.3, { sy: 1.22, sx: 0.9, r: 3 }],
        [0.6, { sy: 0.92, sx: 1.06, r: -3 }],
        [1, { sy: 1, sx: 1 }],
      ],
      `<path d="M0 1q-5-1-4-6q1-4 4-8q3 4 4 8q1 5-4 6z" fill="#f08a2c"/><path d="M0 1q-3-1-2.300-4q.6-2 2.300-4q1.700 2 2.300 4q.7 3-2.300 4z" fill="#ffe28a"/>`,
      delay,
    )}</g>`;
  return { light, move, moving, hue, tone, flame, id };
}

function drawThing(x, k) {
  const paint = (usual) => {
    const base = k.tone(k.hue(x.colour ?? usual));
    return { base, dark: mix(base, "#15131c", 0.25) };
  };
  const { it } = x;
  const glow = it.glows && (it.glows.only !== "dark" || k.light.glow > 0.4) ? it.glows : null;
  const shine = (part) => {
    const much = part * (x.prep === "with" ? 0.6 : 1);
    return glow
      ? `<circle cx="${glow.x ?? 0}" cy="${glow.y}" r="${glow.r}" fill="url(#${k.id}glow)" opacity="${(k.light.glow * much).toFixed(2)}"/>`
      : "";
  };
  const ray = `<path d="M0 0L700-70V70z" fill="url(#${k.id}ray)"/>`;
  const beam =
    it.beam && k.light.glow > 0.4
      ? `<g transform="translate(0 ${it.beam})">${k.move.loop(
          7,
          [
            [0, { sx: 1 }],
            [0.5, { sx: -1 }],
            [1, { sx: 1 }],
          ],
          ray,
        )}</g>`
      : "";
  const lamps =
    it.lamps && k.light.glow > 0.4
      ? `<path transform="translate(${it.w / 2 - 2} -22)" d="M0 0L230-26V44z" fill="url(#${k.id}ray)"/>`
      : "";
  return `${beam}${shine(0.9)}${it.draw({ ...k, paint })}${lamps}${shine(0.3)}`;
}

// The name of something that nobody has drawn yet, on a card
const card = (word, k) => ({
  w: 70,
  h: 46,
  svg: `<rect x="-35" y="-46" width="70" height="46" rx="3" fill="${k.tone("#f4efe2")}"/><rect x="-32" y="-43" width="64" height="40" rx="2" fill="none" stroke="${k.tone("#8f8878")}" stroke-dasharray="4 3"/><text y="-19" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="${Math.min(12, 90 / word.length)}" fill="${k.tone("#4b463d")}">${esc(word)}</text>`,
});

function scene(film, shot, move, id) {
  const [W, H] = SHAPES[film.shape];
  const light = lightOf(shot.time, shot.weather);
  const { groups, behind, above } = arrange(shot);
  const from = shot.start;
  const to = shot.start + shot.sec;

  // ---- draw every group around its own middle ----
  const mover = groups.find((g) => {
    const thing = g.carrier?.it ?? g.who.it;
    const goes = ["walk", "run", "go"].includes(g.who.verb);
    return (
      goes &&
      (g.who.kind === "person" ||
        thing?.ride ||
        thing?.air ||
        thing?.floats ||
        thing?.big ||
        ["cat", "dog", "ball"].includes(g.who.id))
    );
  });
  const along = (g) =>
    Boolean(
      mover &&
      (g === mover ||
        g.source === mover.source ||
        (g.who.kind === "person" && g.who.verb === mover.who.verb && !g.carrier && !mover.carrier)),
    );
  const drawn = groups.map((g) => {
    const moving = along(g);
    const k = tools(light, move, moving, id);
    const { who, carrier } = g;
    let lift = carrier ? (carrier.it.top ?? carrier.it.seat ?? 0) : 0;
    const under = carrier ? drawThing(carrier, k) : "";
    if (who.kind === "thing") {
      const air = who.it.air && !carrier ? 96 : 0;
      return {
        w: Math.max(who.it.w, carrier?.it.w ?? 0),
        h: who.it.h,
        y: lift + air,
        svg: `${under}<g transform="translate(0 ${-(lift + air)})">${drawThing(who, k)}</g>`,
        own: who.it.w,
        floats: who.it.floats,
      };
    }
    const seat = carrier?.it.seat;
    const inside = carrier?.it.ride && !seat; // in a car
    const pose = seat && who.verb !== "sleep" ? "sit" : inside ? "sit" : (POSES[who.verb] ?? "stand");
    const held = who.holds && {
      svg: drawThing({ ...who.holds, it: THINGS[who.holds.id] }, k),
      high: THINGS[who.holds.id].high,
      hang: who.holds.id === "lantern" ? 26 : 0,
    };
    const boat = carrier?.id === "boat";
    const p = person(
      {
        ...who,
        pose,
        held,
        seat: boat ? 12 : seat,
        lie: who.verb === "sleep" ? (carrier?.it.lie ?? 9) + 4 : 0,
      },
      k,
      g.variant,
    );
    if (inside) {
      // only the head and shoulders show in the window of a car
      return {
        w: carrier.it.w,
        h: 50,
        y: 0,
        own: carrier.it.w,
        svg: `${under}<clipPath id="${id}car"><path d="M4-49h9q10 1 18 13h-27z"/></clipPath><g clip-path="url(#${id}car)"><g transform="translate(11 15) scale(.62)">${p.svg}</g></g>`,
      };
    }
    const body = boat
      ? `<g transform="translate(-6 -6)">${p.svg}</g>${under}`
      : `${under}<g transform="translate(${carrier?.id === "bicycle" ? -10 : 0} 0)">${p.svg}</g>`;
    lift = 0;
    return {
      person: true,
      holds: Boolean(held),
      w: Math.max(carrier?.it.w ?? 0, pose === "sleep" ? 96 : 40 * p.size),
      own: pose === "sleep" ? 96 : 40,
      h: pose === "sleep" ? 30 : p.h,
      y: pose === "sleep" ? (carrier?.it.lie ?? 0) : lift,
      size: p.size,
      top: p.h,
      svg: boat
        ? k.move.loop(
            4,
            [
              [0, { r: -1.5 }],
              [0.5, { r: 1.5, y: -2 }],
              [1, { r: -1.5 }],
            ],
            body,
          )
        : body,
      floats: carrier?.it.floats,
    };
  });
  const quiet = tools(light, move, false, id);
  if (!drawn.length && shot.missing.length) {
    const c = card(shot.missing[0], quiet);
    drawn.push({ ...c, y: 0, own: c.w });
  }

  // ---- where they stand ----
  const gap = 16;
  const width = drawn.reduce((n, d) => n + d.w + gap, -gap);
  let x = -width / 2;
  drawn.forEach((d) => {
    d.x = x + d.w / 2;
    x += d.w + gap;
  });
  const first = drawn[0];
  const lone = !first && behind.length === 0;

  // ---- the camera ----
  const tall = H > W;
  const kw = (tall ? 0.25 : 0.38) * (H / 100);
  const cyWide = (-(tall ? 0.24 : 0.29) * H) / kw;
  const fit = (w, h, partW, partH) => Math.min((W * partW) / w, (H * partH) / h);
  let cam = { k: kw, x: 0, y: cyWide };
  if (first && shot.size === "wide") {
    const high = Math.max(...drawn.map((d) => d.h + d.y));
    const k = Math.min(kw, fit(width, high, 0.86, 0.66));
    cam = { k, x: 0, y: (cyWide * kw) / k };
  } else if (first) {
    const close = shot.size === "close";
    const pair = !close && drawn[1]?.person && first.person ? drawn[1] : null;
    if (first.person && first.own < 90) {
      const s = first.size;
      const k = Math.min(
        H / ((close ? 39 : 74) * s),
        W / ((close ? 34 : first.holds ? 70 : 56) * s + (pair ? pair.x - first.x : 0)),
      );
      cam = {
        k,
        x: (pair ? (first.x + pair.x) / 2 : first.x) + (first.holds && !close ? 6 : 0),
        y: -(first.top - (close ? 15 : 30) * s),
      };
    } else {
      const k = fit(first.own, first.h, close ? 0.62 : 0.42, close ? 0.62 : 0.4);
      cam = { k, x: first.x, y: -(first.y + first.h * 0.52) };
    }
  }
  if (lone && above.length) {
    cam.y -= (H * (shot.size === "wide" ? 0.14 : 0.6)) / kw; // look up, away from the ground
  }
  const span = shot.size === "wide" ? 1 : 0.4;
  const speed = SPEED[mover?.who.verb] ?? 0;
  const way = mover
    ? Math.min(speed * shot.sec * span, shot.camera === "follow" ? 1e4 : (W * 0.62) / cam.k)
    : 0;
  const path = [
    [from, -way / 2],
    [to, way / 2],
  ];

  const a = { ...cam };
  const b = { ...cam };
  const sideways = (0.2 * W) / cam.k;
  const upright = (0.2 * H) / cam.k;
  if (shot.camera === "push") b.k *= 1.32;
  if (shot.camera === "pull") a.k *= 1.32;
  if (shot.camera === "left") [a.x, b.x] = [cam.x + sideways, cam.x - sideways];
  if (shot.camera === "right") [a.x, b.x] = [cam.x - sideways, cam.x + sideways];
  if (shot.camera === "up") [a.y, b.y] = [cam.y + upright * 0.6, cam.y - upright];
  if (shot.camera === "down") [a.y, b.y] = [cam.y - upright, cam.y + upright * 0.3];
  if (shot.camera === "follow")
    [a.x, b.x] = way ? [cam.x - way / 2, cam.x + way / 2] : [cam.x - sideways, cam.x + sideways];
  const steps =
    shot.camera === "hand"
      ? Array.from({ length: Math.ceil(shot.sec * 2) + 1 }, (_, i) => i / Math.ceil(shot.sec * 2))
      : [0, 1];
  const shake = (0.008 * W) / cam.k;
  const views = steps.map((s) => ({
    t: from + s * shot.sec,
    k: a.k + (b.k - a.k) * s,
    x: a.x + (b.x - a.x) * s + (shot.camera === "hand" ? Math.sin(s * 47) * shake : 0),
    y: a.y + (b.y - a.y) * s + (shot.camera === "hand" ? Math.cos(s * 31) * shake : 0),
  }));
  const even = shot.camera === "follow"; // the camera keeps the pace of the person
  const layer = (p, svg) => {
    const keys = views.map((v) => {
      const k = kw * (v.k / kw) ** p;
      const y = cyWide + (v.y - cyWide) * Math.min(1, p);
      return [v.t, { x: W / 2 - v.x * p * k, y: H / 2 - y * k, s: k }];
    });
    const same = keys.every(([, q]) => ["x", "y", "s"].every((n) => Math.abs(q[n] - keys[0][1][n]) < 0.01));
    return same
      ? `<g transform="translate(${keys[0][1].x.toFixed(2)} ${keys[0][1].y.toFixed(2)}) scale(${keys[0][1].s.toFixed(4)})">${svg}</g>`
      : move.along(keys, svg, !even);
  };

  // ---- put the paper layers on top of each other ----
  const shore = shot.cast.length > 0 && drawn.some((d) => !d.floats);
  const layers = PLACES[shot.place]({ light, lit: quiet.tone, move, shore }).filter(
    (l) => !(lone && above.length) || l.p < 0.2,
  );
  const back = behind.map((x, i) => {
    const near = x.it.back;
    const side = [1, -1, 1.9, -1.9][i % 4];
    const wide = Math.min((0.31 * W) / kw, 150);
    const s = near ? 1 : x.it.h > 200 ? 0.74 : 0.8;
    const goes = !mover && x.verb === "go";
    const inner = `<g transform="translate(${(side * wide).toFixed(1)} ${near ? -14 : -30}) scale(${s})">${drawThing(x, { ...quiet, moving: goes })}</g>`;
    return { p: near ? 0.92 : 0.72, svg: inner };
  });
  const shadow = (d) =>
    d.floats || (d.y > 60 && !d.person) || shot.place === "sky"
      ? ""
      : `<ellipse cx="${d.x}" cy="1" rx="${d.w * 0.5}" ry="${Math.min(5, 2 + d.w * 0.03)}" fill="#0c1020" opacity=".2"/>`;
  const people = drawn
    .map((d, i) => {
      const svg = `<g transform="translate(${d.x.toFixed(1)} 0)">${d.svg}</g>`;
      const whole = `${shadow(d)}${svg}`;
      return groups[i] && along(groups[i]) && way
        ? move.along(
            path.map(([t, px]) => [t, { x: px }]),
            whole,
            false,
          )
        : whole;
    })
    .join("");
  const heaven = above
    .map(
      (x) =>
        `<g transform="translate(${(W * (0.5 + x.it.at[0])).toFixed(0)} ${(H * x.it.at[1]).toFixed(0)}) scale(${(H / 420).toFixed(2)})">${drawThing(x, quiet)}</g>`,
    )
    .join("");
  const skyBig =
    lone && above.length
      ? `<g transform="translate(${W / 2} ${H * 0.36}) scale(${shot.size === "close" ? 2.6 : 1.3}) translate(${-W * (0.5 + above[0].it.at[0])} ${-H * above[0].it.at[1]})">${heaven}</g>`
      : heaven;
  const picture = [
    sky({ light, W, H, id: `${id}sky` }),
    `<defs><radialGradient id="${id}glow"><stop stop-color="#ffcf73" stop-opacity=".85"/><stop offset=".3" stop-color="#ffb14d" stop-opacity=".32"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient><linearGradient id="${id}ray"><stop stop-color="#fff0b3" stop-opacity=".75"/><stop offset="1" stop-color="#fff0b3" stop-opacity="0"/></linearGradient><radialGradient id="${id}edge" r=".75"><stop offset=".62" stop-color="#0b0d18" stop-opacity="0"/><stop offset="1" stop-color="#0b0d18" stop-opacity=".3"/></radialGradient></defs>`,
    above.length
      ? layer(
          0.04,
          `<g transform="scale(${1 / kw}) translate(${-W / 2} ${-(H / 2 - cyWide * kw)})">${skyBig}</g>`,
        )
      : "",
    ...layers.filter((l) => !l.front && l.p < 0.72).map((l) => layer(l.p, l.svg)),
    ...back.filter((l) => l.p < 0.8 && shot.place !== "street").map((l) => layer(l.p, l.svg)),
    ...layers.filter((l) => !l.front && l.p >= 0.72).map((l) => layer(l.p, l.svg)),
    ...back.filter((l) => l.p >= 0.8 || shot.place === "street").map((l) => layer(l.p, l.svg)),
    layer(1, people),
    ...layers.filter((l) => l.front).map((l) => layer(l.p, l.svg)),
    weather({ light, W, H, move }),
    `<rect width="${W}" height="${H}" fill="url(#${id}edge)"/>`,
  ].join("");
  return picture;
}

const wrap = (text, most) =>
  text.split(/\s+/).reduce((lines, w) => {
    const last = lines.at(-1);
    return last !== undefined && `${last} ${w}`.length <= most
      ? [...lines.slice(0, -1), `${last} ${w}`]
      : [...lines, w];
  }, []);

function subtitle(text, W, H) {
  if (!text) {
    return "";
  }
  const size = Math.round(Math.min(W, H) * 0.042);
  const lines = wrap(text, Math.floor((W * 0.84) / (size * 0.52))).slice(0, 3);
  const y = H - size * 1.7 - (lines.length - 1) * size * 1.25;
  return `<g font-family="Helvetica,Arial,sans-serif" font-weight="600" font-size="${size}" text-anchor="middle" fill="#fff" stroke="#0b0d18" stroke-width="${size * 0.2}" stroke-linejoin="round" paint-order="stroke">${lines.map((l, i) => `<text x="${W / 2}" y="${(y + i * size * 1.25).toFixed(0)}">${esc(l)}</text>`).join("")}</g>`;
}

const blank = (W, H, id) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" data-storydown="${id}"><rect width="${W}" height="${H}" fill="#e7e2d6"/></svg>`;

// moment: seconds for one still picture; leave it out for a picture that moves by itself
export function film(it, { moment = null, id = "s", captions = true } = {}) {
  const [W, H] = SHAPES[it.shape];
  if (!it.shots.length) {
    return blank(W, H, id);
  }
  const move = motion(it.sec, moment, id);
  const at = moment === null ? null : Math.min(it.sec - 0.001, Math.max(0, moment));
  const shots = it.shots
    .filter((s) => at === null || (at >= s.start && at < s.start + s.sec))
    .map((s) => {
      const dark = s.fade
        ? move.along(
            [
              [s.start, { o: 1 }],
              [s.start + Math.min(0.7, s.sec / 2), { o: 0 }],
            ],
            `<rect width="${W}" height="${H}" fill="#07080f"/>`,
          )
        : "";
      return move.during(
        s.start,
        s.start + s.sec,
        `${scene(it, s, move, `${id}${s.n}`)}${captions ? subtitle(s.say, W, H) : ""}${dark}`,
      );
    })
    .join("");
  const css = move.css();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(it.title || "Storyboard")}">${it.title ? `<title>${esc(it.title)}</title>` : ""}${css ? `<style>${css}</style>` : ""}${shots}</svg>`;
}

// The arrows that a storyboard artist draws for a camera move
function arrow(camera, W, H) {
  const head = (x, y, r) =>
    `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0l-34-20v40z" fill="#fff" stroke="none"/>`;
  const line = (d) => `<path d="${d}" fill="none"/>`;
  const box = (m) =>
    `<rect x="${W * m}" y="${H * m}" width="${W * (1 - 2 * m)}" height="${H * (1 - 2 * m)}" fill="none" stroke-dasharray="26 16"/>`;
  const corner = (inward) =>
    [
      [0, 0, 45],
      [1, 0, 135],
      [1, 1, 225],
      [0, 1, 315],
    ]
      .map(([x, y, r]) => {
        const q = (m) => [W * (x ? 1 - m : m), H * (y ? 1 - m : m)];
        const [s, e] = inward ? [q(0.05), q(0.15)] : [q(0.16), q(0.06)];
        const turn = (Math.atan2(e[1] - s[1], e[0] - s[0]) * 180) / Math.PI;
        void r;
        return line(`M${s}L${e}`) + head(e[0], e[1], turn);
      })
      .join("");
  const y = H * 0.12;
  const parts = {
    push: () => box(0.17) + corner(true),
    pull: () => box(0.17) + corner(false),
    left: () => line(`M${W * 0.62} ${y}H${W * 0.4}`) + head(W * 0.38, y, 180),
    right: () => line(`M${W * 0.38} ${y}H${W * 0.6}`) + head(W * 0.62, y, 0),
    follow: () => line(`M${W * 0.38} ${y}H${W * 0.6}`) + head(W * 0.62, y, 0),
    up: () => line(`M${W * 0.92} ${H * 0.62}V${H * 0.4}`) + head(W * 0.92, H * 0.38, -90),
    down: () => line(`M${W * 0.92} ${H * 0.38}V${H * 0.6}`) + head(W * 0.92, H * 0.62, 90),
  }[camera];
  return parts ? `<g stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".92">${parts()}</g>` : "";
}

const NAMES = {
  still: "still",
  push: "push in",
  pull: "pull back",
  left: "pan left",
  right: "pan right",
  up: "tilt up",
  down: "tilt down",
  follow: "follow",
  hand: "handheld",
};

// One page with every shot, to print or to send
export function sheet(it, { id = "p", columns } = {}) {
  const [W, H] = SHAPES[it.shape];
  if (!it.shots.length) {
    return blank(W, H, id);
  }
  const across = columns ?? (H > W ? 4 : 3);
  const w = 560 * (H > W ? 0.72 : 1);
  const h = (w * H) / W;
  const note = 150;
  const edge = 60;
  const top = it.title ? 150 : edge;
  const rows = Math.ceil(it.shots.length / across);
  const full = [edge * 2 + across * w + (across - 1) * 44, top + rows * (h + note) + 10];
  const panels = it.shots
    .map((s, i) => {
      const x = edge + (i % across) * (w + 44);
      const y = top + Math.floor(i / across) * (h + note);
      const move = motion(it.sec, s.start + s.sec * (s.camera === "push" ? 0 : 0.5), id);
      const text = wrap(s.text, Math.floor(w / 10.5)).slice(0, 2);
      const say = s.say ? wrap(`“${s.say}”`, Math.floor(w / 10)).slice(0, 2) : [];
      return `<g transform="translate(${x} ${y})"><svg width="${w}" height="${h}" viewBox="0 0 ${W} ${H}">${scene(it, s, move, `${id}${s.n}`)}${arrow(s.camera, W, H)}</svg><rect width="${w}" height="${h}" fill="none" stroke="#1b1d26" stroke-width="3"/><text y="${h + 32}" font-size="21" font-weight="700">${s.n}<tspan font-weight="400" fill="#5d6070">  ${s.sec}s, ${s.size}, ${NAMES[s.camera]}</tspan></text>${text.map((l, n) => `<text y="${h + 60 + n * 24}" font-size="19">${esc(l)}</text>`).join("")}${say.map((l, n) => `<text y="${h + 60 + (text.length + n) * 24}" font-size="19" font-style="italic" fill="#a3331f">${esc(l)}</text>`).join("")}</g>`;
    })
    .join("");
  const title = it.title
    ? `<text x="${edge}" y="86" font-size="46" font-weight="700">${esc(it.title)}</text><text x="${edge}" y="118" font-size="19" fill="#5d6070">${it.shots.length} shots, ${Math.round(it.sec * 10) / 10} seconds</text>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${full[0]} ${full[1]}" width="${full[0]}" height="${full[1]}" font-family="Helvetica,Arial,sans-serif" fill="#1b1d26"><rect width="100%" height="100%" fill="#fff"/>${title}${panels}</svg>`;
}
