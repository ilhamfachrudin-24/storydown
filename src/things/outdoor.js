// Things under the open sky, and what is in it.
const leaves = (move, inner, sec = 5) =>
  move.loop(
    sec,
    [
      [0, { r: -1.2 }],
      [0.5, { r: 1.2 }],
      [1, { r: -1.2 }],
    ],
    inner,
  );
export default {
  tree: {
    w: 90,
    h: 170,
    big: true,
    home: ["field", "forest", "street"],
    draw: ({ paint, tone, move }) => {
      const c = paint("green");
      return `<path d="M-6 0q4-40 1-86h10q-1 46 5 86z" fill="${tone("#5d4433")}"/>${leaves(move, `<path d="M-46-92q-10-26 12-38q-2-28 28-30q30-12 42 18q24 8 16 34q4 26-26 28q-18 16-40 4q-28 6-32-16z" fill="${c.dark}"/><path d="M-36-104q-6-20 14-28q0-22 24-22q24-6 30 16q16 8 8 24q-8 14-26 10q-14 12-28 4q-18 4-22-4z" fill="${c.base}"/>`)}`;
    },
  },
  palm: {
    w: 100,
    h: 165,
    big: true,
    home: ["sea"],
    draw: ({ paint, tone, move }) => {
      const c = paint("green");
      const leaf = (r, fill) =>
        `<path transform="rotate(${r})" d="M0 0q26-20 54 4q-28-8-54-4z" fill="${fill}"/>`;
      return `<path d="M-5 0q10-70 4-140h6q8 70 6 140z" fill="${tone("#7a5b40")}"/><g transform="translate(2 -141)">${leaves(move, [-160, -30, 200, 20].map((r) => leaf(r, c.dark)).join("") + [-125, -60, 175, 0].map((r) => leaf(r, c.base)).join(""), 4)}<circle cx="3" cy="5" r="4" fill="${tone("#6b4a2f")}"/></g>`;
    },
  },
  flower: {
    w: 12,
    h: 26,
    held: true,
    draw: ({ paint, tone, move }) =>
      leaves(
        move,
        `<path d="M0 0q1.500-10 0-20" stroke="${tone("#4c8a50")}" stroke-width="1.400" fill="none"/><path d="M0-8q6-5 8-1q-4 3-8 1z" fill="${tone("#4c8a50")}"/>${[0, 72, 144, 216, 288].map((r) => `<ellipse transform="translate(0 -21) rotate(${r})" cy="-3.600" rx="2.400" ry="3.600" fill="${paint("red").base}"/>`).join("")}<circle cy="-21" r="2" fill="${tone("#eab630")}"/>`,
        3.5,
      ),
  },
  rock: {
    w: 50,
    h: 28,
    seat: 24,
    draw: ({ paint }) =>
      `<path d="M-26 0l4-17 15-11 18 4 13 12 4 12z" fill="${paint("grey").base}"/><path d="M11-24l13 12 4 12h-20z" fill="${paint("grey").dark}"/>`,
  },
  fire: {
    w: 34,
    h: 38,
    glows: { y: -14, r: 170 },
    home: ["field", "forest", "sea", "desert", "mountain"],
    draw: ({ tone, flame }) =>
      `<path d="M-17-1l30-7 2 4-30 7zM17-1l-30-7-2 4 30 7z" fill="${tone("#5d4433")}"/>${flame(-5, -4, 2.2)}${flame(6, -4, 1.9, 0.4)}${flame(0, -4, 3, 0.8)}`,
  },
  tent: {
    w: 96,
    h: 60,
    big: true,
    home: ["field", "forest", "desert", "mountain"],
    draw: ({ paint }) =>
      `<path d="M-50 0l42-62 58 62z" fill="${paint("orange").base}"/><path d="M-8-62l58 62h-36z" fill="${paint("orange").dark}"/><path d="M-8-62l-14 62h24z" fill="#33272a"/>`,
  },
  house: {
    w: 150,
    h: 140,
    big: true,
    home: ["field", "street", "sea", "forest", "mountain"],
    glows: { x: -34, y: -42, r: 60, only: "dark" },
    draw: ({ paint, tone, light }) => {
      const c = paint("#e2cfab");
      const pane = light.glow > 0.4 ? "#ffd47a" : tone("#a9cbd6");
      return `<path d="M34-150h16v40h-16z" fill="${tone("#8a4a3c")}"/><rect x="-64" y="-84" width="128" height="84" fill="${c.base}"/><rect x="24" y="-84" width="40" height="84" fill="${c.dark}"/><path d="M-78-80l78-62 78 62z" fill="${tone("#a4483a")}"/><path d="M0-142l78 62h-50z" fill="${tone("#84372c")}"/><rect x="-48" y="-60" width="30" height="30" fill="${pane}"/><path d="M-34.500-60h3v30h-3zM-48-46.500h30v3h-30z" fill="${tone("#f3ead6")}"/><rect x="-6" y="-54" width="26" height="54" fill="${tone("#5b3c2e")}"/><circle cx="14" cy="-26" r="1.800" fill="${tone("#eab630")}"/>`;
    },
  },
  tower: {
    w: 96,
    h: 330,
    big: true,
    home: ["street"],
    draw: ({ paint, tone, light }) => {
      const c = paint("#8ea3b5");
      const on = light.glow > 0.4;
      const panes = Array.from({ length: 36 }, (_, i) =>
        (i * 7) % 5 < (on ? 3 : 5)
          ? `<rect x="${-36 + (i % 4) * 19}" y="${-312 + Math.floor(i / 4) * 32}" width="12" height="18" fill="${on ? "#ffd98f" : tone("#cfe2ea")}"/>`
          : "",
      ).join("");
      return `<rect x="-46" y="-326" width="92" height="326" fill="${c.base}"/><rect x="38" y="-326" width="10" height="326" fill="${c.dark}"/>${panes}`;
    },
  },
  lighthouse: {
    w: 70,
    h: 250,
    big: true,
    home: ["sea"],
    beam: -222,
    draw: ({ paint, tone, light }) => {
      const c = paint("red");
      const white = tone("#f3ecdd");
      return `<path d="M-60 0q8-22 40-24h44q30 4 38 24z" fill="${tone("#6d6a6e")}"/><path d="M-25-20l8-184h34l8 184z" fill="${white}"/><path d="M-23.200-60l2-46h42.400l2 46zM-19.500-146l1.800-40h35.400l1.800 40z" fill="${c.base}"/><path d="M8-204h9l8 184h-12z" fill="#000" opacity=".12"/><rect x="-23" y="-209" width="46" height="6" fill="${tone("#3b3a42")}"/><rect x="-13" y="-233" width="26" height="24" fill="${light.glow > 0.4 ? "#ffe7a3" : tone("#bcd5dc")}"/><path d="M-1-233h2v24h-2z" fill="${tone("#3b3a42")}"/><path d="M-17-233q17-26 34 0z" fill="${c.dark}"/><rect x="-6" y="-40" width="12" height="20" fill="${tone("#4b3a33")}"/>`;
    },
  },
  moon: {
    sky: true,
    w: 40,
    h: 40,
    at: [0.24, 0.2],
    draw: ({ light }) =>
      `<circle r="42" fill="#fff" opacity=".07"/><circle r="22" fill="${light.time === "night" ? "#f4efd9" : "#f7f4ea"}"/><circle cx="-6" cy="-5" r="5" fill="#d9d2b8" opacity=".6"/><circle cx="7" cy="6" r="3.400" fill="#d9d2b8" opacity=".6"/>`,
  },
  sun: {
    sky: true,
    w: 40,
    h: 40,
    at: [-0.26, 0.2],
    draw: ({ light }) =>
      `<circle r="60" fill="${light.sun}" opacity=".16"/><circle r="40" fill="${light.sun}" opacity=".25"/><circle r="25" fill="${light.sun}"/>`,
  },
  star: {
    sky: true,
    w: 20,
    h: 20,
    at: [0.1, 0.16],
    draw: ({ move }) =>
      move.loop(
        2.6,
        [
          [0, { s: 1 }],
          [0.5, { s: 1.35 }],
          [1, { s: 1 }],
        ],
        `<path d="M0-13l3 10 10 3-10 3-3 10-3-10-10-3 10-3z" fill="#fff3c4"/>`,
      ),
  },
  cloud: {
    sky: true,
    w: 90,
    h: 36,
    at: [-0.14, 0.18],
    draw: ({ light, move }) =>
      move.loop(
        16,
        [
          [0, { x: -14 }],
          [0.5, { x: 14 }],
          [1, { x: -14 }],
        ],
        `<path d="M-52 14q-16-2-12-16q4-10 18-8q6-20 28-16q18-12 34 6q22-4 24 14q14 16-6 20z" fill="${light.time === "night" ? "#5b7197" : "#fdfbf4"}" opacity=".92"/>`,
      ),
  },
};
