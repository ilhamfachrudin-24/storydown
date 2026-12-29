// The light of every time of day, and small sums with colours.
const parts = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, k) =>
  `#${parts(a)
    .map((v, i) =>
      Math.round(v + (parts(b)[i] - v) * k)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

export const COLOURS = {
  red: "#c8372d",
  orange: "#e07a2a",
  yellow: "#eab630",
  green: "#4c8a50",
  blue: "#2f66a8",
  purple: "#6f4a99",
  pink: "#dd7f98",
  brown: "#84583a",
  white: "#f1ece0",
  black: "#2b2a30",
  grey: "#8d9095",
};

// sky: top and bottom. air: what far things fade into. land: far, middle and near ground. shade: the colour of the
// dark, and how strongly it covers everything. glow: how much a lamp shows.
export const LIGHT = {
  day: {
    sky: ["#6fb2d2", "#dcebe4"],
    air: "#bcd8da",
    land: ["#8fb08a", "#6f9a66", "#547f4e"],
    shade: ["#27506b", 0.04],
    glow: 0.15,
    sun: "#fff6d8",
  },
  dawn: {
    sky: ["#7f95bd", "#f9cfae"],
    air: "#e3bfb4",
    land: ["#9a9a92", "#78866f", "#55694f"],
    shade: ["#6b5478", 0.2],
    glow: 0.55,
    sun: "#ffe9bd",
  },
  dusk: {
    sky: ["#4a3f72", "#f08a4b"],
    air: "#c9705a",
    land: ["#7a4f5b", "#5a3f4d", "#3b2c3a"],
    shade: ["#4a2348", 0.3],
    glow: 0.8,
    sun: "#ffd27a",
  },
  night: {
    sky: ["#0c1633", "#2c4a78"],
    air: "#28446f",
    land: ["#1d3457", "#152744", "#0d1a31"],
    shade: ["#14245a", 0.46],
    glow: 1,
    sun: "#eef1e2",
  },
};
const DULL = {
  rain: ["#5d6c78", 0.45],
  snow: ["#c4d0da", 0.4],
  fog: ["#c3cccb", 0.6],
  clear: ["#000000", 0],
};

export function lightOf(time, weather) {
  const l = LIGHT[time];
  const [tone, much] = DULL[weather];
  const cover = time === "night" ? mix(tone, l.shade[0], 0.65) : tone;
  const dull = (c) => mix(c, cover, much);
  const land =
    weather === "snow"
      ? l.land.map((c, i) => mix(c, time === "night" ? "#8fa5c8" : "#f3f6f7", [0.7, 0.8, 0.88][i]))
      : l.land;
  return {
    ...l,
    time,
    weather,
    sky: l.sky.map(dull),
    air: dull(l.air),
    land: land.map((c) => mix(c, cover, much * 0.5)),
    // the colour of a thing in this light
    lit: (c, k = 1) => mix(mix(c, l.shade[0], l.shade[1] * k), cover, much * 0.25),
  };
}
