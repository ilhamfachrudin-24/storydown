// Things in a house. See README.md in this folder for how to add one.
export default {
  table: {
    w: 74,
    h: 38,
    top: 38,
    home: ["room"],
    draw: ({ paint }) => {
      const c = paint("brown");
      return `<path d="M-30-34h6l-3 34h-5zM24-34h6l2 34h-5z" fill="${c.dark}"/><rect x="-37" y="-38" width="74" height="5" rx="1.5" fill="${c.base}"/><rect x="-32" y="-33" width="64" height="5" fill="${c.dark}"/>`;
    },
  },
  chair: {
    w: 26,
    h: 50,
    seat: 25,
    draw: ({ paint }) => {
      const c = paint("brown");
      return `<path d="M-12-52h4v52h-4zM8-24h4v24h-4z" fill="${c.dark}"/><path d="M-12-50h5v18h-5zM-13-27h26v5h-26z" fill="${c.base}"/>`;
    },
  },
  bed: {
    w: 116,
    h: 44,
    seat: 25,
    lie: 27,
    home: ["room"],
    draw: ({ paint, tone }) => {
      const c = paint("blue");
      return `<path d="M-58-46h6v46h-6zM52-30h6v30h-6z" fill="${tone("#6b4a35")}"/><rect x="-54" y="-20" width="108" height="10" fill="${tone("#7d5a42")}"/><rect x="-52" y="-27" width="104" height="9" rx="3" fill="${tone("#efe8da")}"/><rect x="-50" y="-34" width="24" height="9" rx="4" fill="${tone("#fbf7ee")}"/><path d="M-16-30q36-6 68 1v17h-68z" fill="${c.base}"/>`;
    },
  },
  door: {
    w: 42,
    h: 104,
    back: true,
    home: ["room", "street"],
    draw: ({ paint, tone }) => {
      const c = paint("green");
      return `<rect x="-24" y="-108" width="48" height="108" fill="${tone("#e6dcc8")}"/><rect x="-20" y="-104" width="40" height="104" fill="${c.base}"/><path d="M-14-97h28v38h-28zM-14-50h28v40h-28z" fill="${c.dark}"/><circle cx="14" cy="-52" r="2.2" fill="${tone("#e6b84a")}"/>`;
    },
  },
  window: {
    w: 56,
    h: 108,
    back: true,
    home: ["room"],
    draw: ({ tone, light }) =>
      `<rect x="-31" y="-112" width="62" height="70" fill="${tone("#e9dfcb")}"/><rect x="-27" y="-108" width="54" height="62" fill="${light.sky[1]}"/><path d="M-1.5-108h3v62h-3zM-27-79h54v3h-54z" fill="${tone("#e9dfcb")}"/>`,
  },
  lantern: {
    w: 14,
    h: 26,
    held: true,
    glows: { y: -10, r: 95 },
    home: ["room"],
    draw: ({ paint, tone, flame }) => {
      const c = paint("#4d4a4a");
      return `<path d="M-5-21a5 6 0 0 1 10 0" fill="none" stroke="${c.dark}" stroke-width="1.3"/><path d="M-5-22h10l2 4h-14z" fill="${c.base}"/><rect x="-6" y="-18" width="12" height="14" rx="1.5" fill="${tone("#ffd98a", 0.2)}"/>${flame(0, -5, 0.8)}<path d="M-6-18h1.6v14h-1.6zM4.4-18h1.6v14h-1.6z" fill="${c.dark}"/><rect x="-8" y="-4" width="16" height="4" rx="1" fill="${c.base}"/>`;
    },
  },
  lamp: {
    w: 22,
    h: 32,
    glows: { y: -24, r: 100 },
    home: ["room"],
    draw: ({ paint, tone }) => {
      const c = paint("yellow");
      return `<path d="M-1.4-18h2.8v16h-2.8z" fill="${tone("#4b4038")}"/><rect x="-6" y="-3" width="12" height="3" rx="1.5" fill="${tone("#4b4038")}"/><path d="M-6-34h12l5 17h-22z" fill="${c.base}"/>`;
    },
  },
  candle: {
    w: 8,
    h: 18,
    held: true,
    glows: { y: -15, r: 70 },
    draw: ({ tone, flame }) =>
      `<rect x="-2.4" y="-11" width="4.8" height="11" fill="${tone("#f4ead2")}"/>${flame(0, -10, 0.75)}<rect x="-5" y="-1.6" width="10" height="1.6" fill="${tone("#8a6a3f")}"/>`,
  },
  book: {
    w: 18,
    h: 5,
    held: true,
    home: ["room"],
    draw: ({ paint, tone }) => {
      const c = paint("red");
      return `<path d="M-10-3.4l10 2 10-2v3l-10 2-10-2z" fill="${c.dark}"/><path d="M-9-5q5-2 9 .8q4-2.800 9-.8v3.400q-5-1.600-9 1q-4-2.600-9-1z" fill="${tone("#f6efdf")}"/><path d="M0-4.200v4" stroke="${tone("#b9ad96")}" stroke-width=".5"/>`;
    },
  },
  letter: {
    w: 14,
    h: 10,
    held: true,
    draw: ({ paint, tone }) => {
      const c = paint("white");
      return `<rect x="-7" y="-10" width="14" height="10" fill="${c.base}"/><path d="M-6.800-9.600l6.800 5.200 6.800-5.200" fill="none" stroke="${c.dark}" stroke-width=".7"/><circle cy="-4.200" r="1.300" fill="${tone("#c8372d")}"/>`;
    },
  },
  cup: {
    w: 9,
    h: 9,
    held: true,
    home: ["room"],
    draw: ({ paint, move }) => {
      const c = paint("white");
      const steam = move.loop(
        2.4,
        [
          [0, { y: 2, o: 0 }],
          [0.4, { y: 0, o: 0.7 }],
          [1, { y: -4, o: 0 }],
        ],
        `<path d="M-1-9q-2-3 0-5t0-5" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round"/>`,
      );
      return `${steam}<path d="M4-7h2.500a2.200 2.200 0 0 1 0 4.500h-3" fill="none" stroke="${c.dark}" stroke-width="1.200"/><path d="M-4.500-8h9l-.8 8h-7.400z" fill="${c.base}"/>`;
    },
  },
  phone: {
    w: 7,
    h: 12,
    held: true,
    glows: { y: -6, r: 26 },
    draw: ({ paint, tone }) =>
      `<rect x="-3.400" y="-12" width="6.800" height="12" rx="1.200" fill="${paint("black").base}"/><rect x="-2.700" y="-10.800" width="5.400" height="9.400" fill="${tone("#bfe3f5", 0.15)}"/>`,
  },
  computer: {
    w: 30,
    h: 21,
    glows: { y: -12, r: 60 },
    home: ["room"],
    draw: ({ paint, tone }) =>
      `<rect x="-14" y="-21" width="28" height="18" rx="1.500" fill="${paint("grey").dark}"/><rect x="-12.600" y="-19.600" width="25.200" height="14.800" fill="${tone("#bfe3f5", 0.15)}"/><path d="M-9-16h12M-9-13h17M-9-10h8" stroke="${tone("#5f9dbb", 0.2)}" stroke-width="1.200"/><path d="M-17-3h34l2 3h-38z" fill="${paint("grey").base}"/>`,
  },
  clock: {
    w: 20,
    h: 20,
    home: ["room"],
    draw: ({ paint, tone, move }) =>
      `<circle cy="-11" r="10.500" fill="${paint("brown").base}"/><circle cy="-11" r="8.600" fill="${tone("#fbf4e2")}"/><path d="M0-18.500v1.800M0-5.300v1.800M7.500-11h-1.800M-5.700-11h-1.800" stroke="${tone("#4b4038")}" stroke-width=".8"/><g transform="translate(0 -11)"><path d="M0 0l3.600-2" stroke="${tone("#2b2a30")}" stroke-width="1.200" stroke-linecap="round"/>${move.loop(
        6,
        [
          [0, { r: 0 }],
          [1, { r: 360 }],
        ],
        `<path d="M0 1v-7" stroke="${tone("#c8372d")}" stroke-width=".7"/>`,
      )}</g>`,
  },
  box: {
    w: 24,
    h: 20,
    held: false,
    draw: ({ paint, tone }) => {
      const c = paint("brown");
      return `<rect x="-12" y="-18" width="24" height="18" fill="${c.base}"/><rect x="-13" y="-20" width="26" height="6" fill="${c.dark}"/><path d="M-2-20h4v20h-4z" fill="${tone("#eab630")}"/>`;
    },
  },
  coin: {
    w: 9,
    h: 9,
    held: true,
    draw: ({ paint, move }) => {
      const c = paint("yellow");
      return `<g transform="translate(0 -5)">${move.loop(
        2.2,
        [
          [0, { sx: 1 }],
          [0.5, { sx: 0.15 }],
          [1, { sx: 1 }],
        ],
        `<circle r="4.800" fill="${c.dark}"/><circle r="3.700" fill="${c.base}"/><path d="M0-2.200v4.400" stroke="${c.dark}" stroke-width="1"/>`,
      )}</g>`;
    },
  },
  umbrella: {
    w: 56,
    h: 46,
    held: true,
    high: "tilt",
    draw: ({ paint }) => {
      const c = paint("red");
      return `<path d="M0-40v40" stroke="#4b4038" stroke-width="1.300"/><path d="M-28-36a28 24 0 0 1 56 0q-5-4-9.300 0q-4.600-4-9.400 0q-4.600-4-9.300 0q-4.600-4-9.400 0q-4.600-4-9.300 0q-4.600-4-9.300 0z" fill="${c.base}"/><path d="M0-60a28 24 0 0 1 28 24q-5-4-9.300 0q-3-19-18.700-24z" fill="${c.dark}"/>`;
    },
  },
  balloon: {
    w: 18,
    h: 62,
    held: true,
    high: true,
    draw: ({ paint, move }) => {
      const c = paint("red");
      return move.loop(
        3.4,
        [
          [0, { r: -4 }],
          [0.5, { r: 4 }],
          [1, { r: -4 }],
        ],
        `<path d="M0 0q3-16 0-34" fill="none" stroke="#6d6a68" stroke-width=".7"/><ellipse cy="-46" rx="9.500" ry="12" fill="${c.base}"/><path d="M0-34l-2 2.500h4z" fill="${c.dark}"/><ellipse cx="-3.300" cy="-50" rx="2" ry="3.600" fill="#fff" opacity=".45"/>`,
      );
    },
  },
  ball: {
    w: 14,
    h: 14,
    held: false,
    draw: ({ paint }) =>
      `<circle cy="-7" r="7" fill="${paint("orange").base}"/><path d="M-7-7q7-5 14 0M0-14q-5 7 0 14" fill="none" stroke="${paint("orange").dark}" stroke-width="1"/>`,
  },
};
