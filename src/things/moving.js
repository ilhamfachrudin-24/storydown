// What drives, sails, flies, walks or swims.
const wheel = (x, r, k) =>
  `<g transform="translate(${x} ${-r})">${
    k.moving
      ? k.move.loop(
          0.9,
          [
            [0, { r: 0 }],
            [1, { r: 360 }],
          ],
          spokes(r, k),
          0,
          true,
        )
      : spokes(r, k)
  }</g>`;
const spokes = (r, k) =>
  `<circle r="${r}" fill="${k.tone("#26252b")}"/><circle r="${r * 0.56}" fill="${k.tone("#b9bcc0")}"/><path d="M-${r * 0.5} 0h${r}M0-${r * 0.5}v${r}" stroke="${k.tone("#6c7076")}" stroke-width="1.600"/>`;
const bob = (k, inner, much = 2, sec = 3.6) =>
  k.move.loop(
    sec,
    [
      [0, { y: 0, r: -1.1 * (much / 2) }],
      [0.5, { y: -much, r: 1.1 * (much / 2) }],
      [1, { y: 0, r: -1.1 * (much / 2) }],
    ],
    inner,
  );
export default {
  boat: {
    w: 110,
    h: 30,
    seat: 8,
    ride: true,
    home: ["sea"],
    floats: true,
    draw: (k) => {
      const c = k.paint("#a5673f");
      return `<path d="M-60-24q58 12 120 0q-8 26-28 32h-66q-20-8-26-32z" fill="${c.base}"/><path d="M-60-24q58 12 120 0l-2 6q-58 12-116 0z" fill="${c.dark}"/>`;
    },
  },
  ship: {
    w: 150,
    h: 160,
    big: true,
    home: ["sea"],
    floats: true,
    draw: (k) => {
      const c = k.paint("#8a4f33");
      return bob(
        k,
        `<path d="M-3-152h5v130h-5z" fill="${k.tone("#5b4334")}"/><path d="M6-146q58 40 52 98h-52z" fill="${k.tone("#f3ecdb")}"/><path d="M-6-128q-44 34-46 80h46z" fill="${k.tone("#ded3ba")}"/><path d="M-76-34h150q-10 34-30 42h-92q-22-10-28-42z" fill="${c.base}"/><path d="M-76-34h150l-3 9h-145z" fill="${c.dark}"/>`,
        3,
        5,
      );
    },
  },
  car: {
    w: 130,
    h: 50,
    ride: true,
    home: ["street"],
    lamps: true,
    draw: (k) => {
      const c = k.paint("red");
      return `<path d="M-64-14q-2-16 12-19l18-3q12-18 26-18h20q14 0 26 18l20 4q9 3 8 18z" fill="${c.base}"/><path d="M-28-36q10-14 20-14h6v14zM2-50h10q12 0 21 14h-31z" fill="${k.tone("#bcd9e2")}"/><path d="M-65-18h132v6h-132z" fill="${c.dark}"/><circle cx="63" cy="-24" r="3.400" fill="#fff0b8"/>${wheel(-36, 12, k)}${wheel(38, 12, k)}`;
    },
  },
  bicycle: {
    w: 84,
    h: 56,
    ride: true,
    home: ["street"],
    seat: 44,
    draw: (k) => {
      const c = k.paint("blue").base;
      const rim = (x) =>
        `<g transform="translate(${x} -17)">${(k.moving
          ? (i) =>
              k.move.loop(
                1,
                [
                  [0, { r: 0 }],
                  [1, { r: 360 }],
                ],
                i,
                0,
                true,
              )
          : (i) => i)(
          `<circle r="16" fill="none" stroke="${k.tone("#2b2a30")}" stroke-width="2.400"/><path d="M-15 0h30M0-15v30M-10-10l20 20M10-10l-20 20" stroke="${k.tone("#9a9da3")}" stroke-width=".6"/>`,
        )}</g>`;
      return `${rim(-26)}${rim(27)}<path d="M-26-17l12-22h32l-18 22h-26M-14-39l14 22M18-39l9 22M18-39l-2-9h8M-14-39l-2-5" fill="none" stroke="${c}" stroke-width="2.600" stroke-linejoin="round"/><path d="M-22-45h12" stroke="${k.tone("#2b2a30")}" stroke-width="3.600" stroke-linecap="round"/>`;
    },
  },
  train: {
    w: 330,
    h: 74,
    big: true,
    home: ["field", "street", "mountain"],
    lamps: true,
    draw: (k) => {
      const c = k.paint("green");
      const pane = k.light.glow > 0.4 ? "#ffd98f" : k.tone("#cfe2ea");
      const car = (x) =>
        `<rect x="${x}" y="-70" width="104" height="56" rx="5" fill="${c.base}"/><rect x="${x}" y="-32" width="104" height="8" fill="${c.dark}"/>${[8, 32, 56, 80].map((d) => `<rect x="${x + d}" y="-60" width="17" height="20" rx="2" fill="${pane}"/>`).join("")}${wheel(x + 22, 8, k)}${wheel(x + 82, 8, k)}`;
      return `${car(-168)}${car(-58)}<path d="M52-14v-51q0-5 5-5h66q34 8 42 56z" fill="${c.base}"/><path d="M118-60q18 6 27 24h-27z" fill="${pane}"/><path d="M52-32h108l3 8h-111z" fill="${c.dark}"/>${wheel(74, 8, k)}${wheel(136, 8, k)}`;
    },
  },
  plane: {
    w: 150,
    h: 50,
    air: true,
    home: ["sky"],
    draw: (k) => {
      const c = k.paint("white");
      return bob(
        k,
        `<path d="M-66-22l-16-26h15l22 22z" fill="${k.tone("#c8372d")}"/><path d="M-76-20q8-10 40-11h74q30 1 38 13q-10 10-40 10h-80q-26-2-32-12z" fill="${c.base}"/><path d="M-6-16l-30 26h16l44-26z" fill="${c.dark}"/><path d="M58-28q8 2 11 7h-13z" fill="${k.tone("#6fa5bf")}"/>${[-34, -20, -6, 8, 22, 36].map((x) => `<circle cx="${x}" cy="-23" r="2.200" fill="${k.tone("#6fa5bf")}"/>`).join("")}`,
        3,
        4,
      );
    },
  },
  cat: {
    w: 40,
    h: 34,
    draw: (k) => {
      const c = k.paint("orange");
      return `<g transform="translate(-14 -10)">${k.move.loop(
        2.8,
        [
          [0, { r: -10 }],
          [0.5, { r: 16 }],
          [1, { r: -10 }],
        ],
        `<path d="M0 0q-14-2-12-20" fill="none" stroke="${c.dark}" stroke-width="4" stroke-linecap="round"/>`,
      )}</g><path d="M-16 0q-3-22 12-23q18-1 19 23z" fill="${c.base}"/><path d="M1-34l2-9 6 6h6l6-6 1 10q2 12-10 13q-13 0-11-14z" fill="${c.base}"/><circle cx="8" cy="-31" r="1.200" fill="#222"/><circle cx="16.500" cy="-31" r="1.200" fill="#222"/><path d="M11.500-28h2l-1 1.200z" fill="#d9707a"/><path d="M-4 0q0-6 5-6t5 6z" fill="${c.dark}"/>`;
    },
  },
  dog: {
    w: 56,
    h: 42,
    draw: (k) => {
      const c = k.paint("#b98350");
      const leg = (x, d) =>
        `<g transform="translate(${x} -16)">${
          k.moving
            ? k.move.loop(
                0.5,
                [
                  [0, { r: -22 }],
                  [0.5, { r: 22 }],
                  [1, { r: -22 }],
                ],
                `<path d="M-2.500 0h5v16h-5z" fill="${d}"/>`,
                x > 0 ? 0.25 : 0,
              )
            : `<path d="M-2.500 0h5v16h-5z" fill="${d}"/>`
        }</g>`;
      return `<g transform="translate(-22 -28)">${k.move.loop(
        0.6,
        [
          [0, { r: -16 }],
          [0.5, { r: 18 }],
          [1, { r: -16 }],
        ],
        `<path d="M0 0q-10-3-10-13" fill="none" stroke="${c.base}" stroke-width="3.600" stroke-linecap="round"/>`,
      )}</g>${leg(-14, c.dark)}${leg(11, c.dark)}<path d="M-24-26q0-6 8-6h24q10 0 10 8v5q0 6-6 6h-30q-6 0-6-6z" fill="${c.base}"/>${leg(-18, c.base)}${leg(14, c.base)}<path d="M8-30q0-14 12-14q9 0 11 6l7 2q1 6-5 7h-8l-5 8h-10z" fill="${c.base}"/><path d="M12-43q-7 1-7 14q6 3 9-4z" fill="${c.dark}"/><circle cx="24" cy="-37" r="1.300" fill="#222"/><circle cx="37" cy="-35" r="1.900" fill="#222"/>`;
    },
  },
  bird: {
    w: 40,
    h: 20,
    air: true,
    home: ["sky"],
    draw: (k) => {
      const c = k.paint("white");
      const wing = (d, f) =>
        k.move.loop(
          0.7,
          [
            [0, { sy: 1 }],
            [0.5, { sy: -0.7 }],
            [1, { sy: 1 }],
          ],
          `<path d="${d}" fill="${f}"/>`,
        );
      return bob(
        k,
        `${wing("M-2 0q-4-22-26-24q8 12 10 24z", c.dark)}<path d="M-20 0q16-8 32-3q7-4 11 1l5 2-6 1.500q-6 7-20 6q-14-1-22-7.500z" fill="${c.base}"/>${wing("M4 0q2-24 22-30q-2 18-12 30z", c.base)}<circle cx="19" cy="-1.500" r=".9" fill="#222"/>`,
        4,
        2.4,
      );
    },
  },
  fish: {
    w: 34,
    h: 18,
    home: ["sea"],
    floats: true,
    draw: (k) => {
      const c = k.paint("orange");
      return bob(
        k,
        `<path d="M-14-9l-10-8v16z" fill="${c.dark}"/><path d="M-16-9q12-13 32 0q-20 13-32 0z" fill="${c.base}"/><circle cx="9" cy="-10.500" r="1.300" fill="#222"/>`,
        3,
        2,
      );
    },
  },
};
