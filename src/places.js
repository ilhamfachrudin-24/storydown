// Where a shot happens. Every place is a few layers of paper; p says how much a layer moves with the camera:
// 0 is as far as the sky, 1 is where the people stand.
import { mix } from "./colour.js";

// always the same "random" numbers for the same place, so two shots of one street show one street
const dice = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const FAR = -56; // the height of the horizon
const ridge = (roll, low, high, step, colour, base = 400) => {
  let d = `M-900 ${base}V${low}`;
  for (let x = -900; x <= 900; x += step) {
    d += `Q${x + step / 2} ${Math.round(low - roll() * high)} ${x + step} ${Math.round(low - roll() * high * 0.4)}`;
  }
  return `<path d="${d}V${base}z" fill="${colour}"/>`;
};
const peaks = (roll, high, step, colour, snow) => {
  let all = "";
  for (let x = -900; x < 900; x += step) {
    const h = high * (0.55 + roll() * 0.6);
    const w = step * (0.8 + roll() * 0.4);
    all += `<path d="M${x - w} ${FAR + 6}L${x} ${FAR - h}L${x + w} ${FAR + 6}z" fill="${colour}"/><path d="M${x} ${FAR - h}L${x + w} ${FAR + 6}H${x + w * 0.2}z" fill="#000" opacity=".1"/>${snow ? `<path d="M${x} ${FAR - h}l${w * 0.28} ${h * 0.28}l${-w * 0.14} ${-h * 0.05}l${-w * 0.12} ${h * 0.1}l${-w * 0.14} ${-h * 0.09}l${-w * 0.16} ${h * 0.04}z" fill="${snow}"/>` : ""}`;
  }
  return all;
};
const ground = (c, y = FAR) => `<rect x="-900" y="${y}" width="1800" height="900" fill="${c}"/>`;
const pine = (x, y, h, c) =>
  `<path d="M${x} ${y - h}l${h * 0.2} ${h * 0.42}h${-h * 0.09}l${h * 0.17} ${h * 0.4}h${-h * 0.56}l${h * 0.17} ${-h * 0.4}h${-h * 0.09}z" fill="${c}"/><rect x="${x - h * 0.025}" y="${y - h * 0.2}" width="${h * 0.05}" height="${h * 0.2}" fill="${c}"/>`;

export const PLACES = {
  studio: ({ light }) => [
    {
      p: 0.3,
      svg: `${ground(mix(light.air, light.land[1], 0.18), -900)}<path d="M-900-24q900-22 1800 0v900h-1800z" fill="${mix(light.air, light.land[2], 0.34)}"/>`,
    },
  ],
  room: ({ light, lit, move }) => {
    const wall = lit("#c9b899");
    const wood = lit("#8b5f42");
    const pane = (x) =>
      `<g transform="translate(${x} -128)"><rect x="-37" y="-37" width="74" height="74" fill="${lit("#efe5d1")}"/><rect x="-32" y="-32" width="64" height="64" fill="${light.sky[1]}"/><path d="M-32 20q20-16 34-6t30-8v26h-64z" fill="${light.land[1]}"/><path d="M-1.500-32h3v64h-3zM-32-1.500h64v3h-64z" fill="${lit("#efe5d1")}"/>${move.loop(
        6,
        [
          [0, { r: -0.6 }],
          [0.5, { r: 0.8 }],
          [1, { r: -0.6 }],
        ],
        `<path d="M-44-42h24q-2 50-14 92h-14q6-40 4-92z" fill="${lit("#b5563f")}"/>`,
      )}<path d="M44-42h-24q2 50 14 92h14q-6-40-4-92z" fill="${lit("#b5563f")}"/><rect x="-50" y="-46" width="100" height="5" rx="2.500" fill="${wood}"/></g>`;
    return [
      {
        p: 0.72,
        svg: `${ground(wall, -900)}<rect x="-900" y="-70" width="1800" height="44" fill="${mix(wall, wood, 0.4)}"/><rect x="-900" y="-72" width="1800" height="3" fill="${mix(wall, wood, 0.7)}"/>${pane(-150)}${pane(230)}<rect x="36" y="-160" width="46" height="36" fill="${wood}"/><rect x="40" y="-156" width="38" height="28" fill="${lit("#8fb0a8")}"/><path d="M40-128v-8l12-12 9 9 7-5 10 10v6z" fill="${lit("#54796b")}"/>`,
      },
      {
        p: 0.9,
        svg: `${ground(wood, -26)}<path d="M-900-26h1800M-900-14h1800M-900 2h1800M-900 24h1800M-900 54h1800" stroke="${mix(wood, "#1a1216", 0.25)}" stroke-width="1"/><ellipse cy="8" rx="170" ry="16" fill="${lit("#a8483c")}"/><ellipse cy="8" rx="156" ry="12.500" fill="none" stroke="${lit("#e2c48d")}" stroke-width="1.600"/>`,
      },
    ];
  },
  sea: ({ light, lit, move, shore }) => {
    const deep = mix(mix(light.sky[1], "#1f6f86", 0.55), light.shade[0], light.shade[1]);
    const near = mix(deep, light.shade[0], 0.25);
    const roll = dice(77);
    const foam = Array.from({ length: 34 }, () => [
      roll() * 1300 - 650,
      FAR + 4 + roll() ** 1.5 * 100,
      14 + roll() * 40,
    ]).map(
      ([x, y, w], i) =>
        `<path d="M${Math.round(x)} ${Math.round(y)}h${Math.round(w)}" stroke="#fff" stroke-width="${(0.6 + (y - FAR) / 60).toFixed(1)}" stroke-linecap="round" opacity="${i % 3 ? 0.22 : 0.4}"/>`,
    );
    const drift = (inner, x, sec) =>
      move.loop(
        sec,
        [
          [0, { x: -x }],
          [0.5, { x }],
          [1, { x: -x }],
        ],
        inner,
      );
    return [
      { p: 0.16, svg: `${ridge(dice(5), FAR + 2, 26, 180, mix(light.air, light.land[1], 0.45), FAR + 4)}` },
      {
        p: 0.42,
        svg: `${ground(deep)}<rect x="-900" y="${FAR}" width="1800" height="30" fill="${mix(deep, light.sky[1], 0.45)}" opacity=".6"/>${drift(foam.slice(0, 17).join(""), 9, 7)}${drift(foam.slice(17).join(""), 14, 5)}`,
      },
      shore
        ? {
            p: 1,
            svg: `${move.loop(
              5,
              [
                [0, { y: 3 }],
                [0.5, { y: -4 }],
                [1, { y: 3 }],
              ],
              `<path d="M-900-13q60-5 120 0t120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0v40h-1800z" fill="#fff" opacity=".55"/>`,
            )}<path d="M-900-8q900-8 1800 0v900h-1800z" fill="${lit("#d9bd8b")}"/><path d="M-900 26q900-10 1800 0v900h-1800z" fill="${lit("#c6a672")}"/>`,
          }
        : {
            p: 1,
            front: true,
            svg: move.loop(
              4,
              [
                [0, { x: -16, y: 1 }],
                [0.5, { x: 16, y: -2 }],
                [1, { x: -16, y: 1 }],
              ],
              `<path d="M-960-5q30-7 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0v900h-1920z" fill="${near}" opacity=".93"/>`,
            ),
          },
    ];
  },
  street: ({ light, lit }) => {
    const roll = dice(21);
    const on = light.glow > 0.4;
    const row = (step, low, high, tones, windows) => {
      let all = "";
      for (let x = -900, i = 0; x < 900; i++) {
        const w = step * (0.7 + roll() * 0.6);
        const h = low + roll() * high;
        const c = tones[i % tones.length];
        all += `<rect x="${x.toFixed(0)}" y="${(FAR - h + 8).toFixed(0)}" width="${(w - 1).toFixed(0)}" height="${(h + 400).toFixed(0)}" fill="${c}"/>`;
        if (windows) {
          for (let wy = FAR - h + 20; wy < FAR - 34; wy += 26) {
            for (let wx = x + 8; wx < x + w - 14; wx += 19) {
              const glow = on && roll() < 0.45;
              all += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="10" height="14" fill="${glow ? "#ffd27a" : mix(c, on ? "#0b1024" : "#eef6f6", on ? 0.35 : 0.45)}"/>`;
            }
          }
          all += `<rect x="${(x + 5).toFixed(0)}" y="${FAR - 20}" width="${(w - 11).toFixed(0)}" height="7" fill="${lit(["#c8553d", "#3f7f78", "#d7a03c", "#5b6fa3"][i % 4])}"/><rect x="${(x + 8).toFixed(0)}" y="${FAR - 13}" width="${(w - 17).toFixed(0)}" height="40" fill="${on ? "#f1c069" : lit("#bcd3d8")}"/>`;
        }
        x += w;
      }
      return all;
    };
    const post = (x) =>
      `<path d="M${x}-8v-128q0-12 14-12h10" fill="none" stroke="${lit("#34343f")}" stroke-width="3.400"/><path d="M${x + 18}-150h16l4 7h-24z" fill="${lit("#34343f")}"/>${on ? `<path d="M${x + 14}-143h24l34 135h-92z" fill="#ffe2a0" opacity=".15"/><ellipse cx="${x + 26}" cy="-142" rx="9" ry="3" fill="#fff1c4"/>` : ""}`;
    return [
      {
        p: 0.22,
        svg: row(
          74,
          70,
          110,
          [mix(light.air, light.shade[0], 0.14), mix(light.air, light.shade[0], 0.2)],
          false,
        ),
      },
      {
        p: 0.62,
        svg: row(
          108,
          100,
          66,
          ["#c98d6b", "#a9b3a0", "#d8bf94", "#8f8ba0", "#b8705a"].map((c) => lit(c)),
          true,
        ),
      },
      {
        p: 0.95,
        svg: `${ground(lit("#b9b2a8"), -34)}${ground(lit("#8d877f"), -10)}${ground(lit("#55545c"), -5)}${Array.from({ length: 16 }, (_, i) => `<rect x="${-900 + i * 118}" y="30" width="56" height="4" fill="${lit("#e9e2c8")}"/>`).join("")}${post(-210)}${post(170)}${post(560)}`,
      },
    ];
  },
  field: ({ light, move }) => {
    const roll = dice(9);
    const tufts = Array.from({ length: 90 }, () => [roll() * 1500 - 750, roll() * 74 - 16])
      .map(
        ([x, y]) =>
          `<path d="M${x.toFixed(0)} ${y.toFixed(0)}q-2-6-4-8M${x.toFixed(0)} ${y.toFixed(0)}q0-7 1-11M${x.toFixed(0)} ${y.toFixed(0)}q3-5 5-7" />`,
      )
      .join("");
    return [
      { p: 0.14, svg: ridge(dice(31), FAR - 6, 60, 210, mix(light.air, light.land[0], 0.4)) },
      { p: 0.34, svg: ridge(dice(12), FAR + 2, 36, 170, light.land[0]) },
      { p: 0.62, svg: `${ridge(dice(8), FAR + 20, 16, 240, light.land[1])}` },
      {
        p: 1,
        svg: `<path d="M-900-20q450-14 900-4t900-6v900h-1800z" fill="${light.land[2]}"/>${move.loop(
          3.6,
          [
            [0, { x: -1.5 }],
            [0.5, { x: 1.5 }],
            [1, { x: -1.5 }],
          ],
          `<g fill="none" stroke="${mix(light.land[2], light.land[0], 0.55)}" stroke-width="1.300" stroke-linecap="round">${tufts}</g>`,
        )}`,
      },
    ];
  },
  forest: ({ light }) => {
    const row = (seed, step, h, c) => {
      const roll = dice(seed);
      return Array.from({ length: Math.ceil(1500 / step) }, (_, i) =>
        pine(-750 + i * step + roll() * step * 0.5, FAR + 26, h * (0.75 + roll() * 0.5), c),
      ).join("");
    };
    return [
      {
        p: 0.16,
        svg:
          row(3, 34, 130, mix(light.air, light.land[1], 0.35)) +
          ground(mix(light.air, light.land[1], 0.35), FAR + 4),
      },
      {
        p: 0.36,
        svg: `${row(14, 52, 180, mix(light.air, light.land[1], 0.75))}${ground(mix(light.air, light.land[1], 0.75), FAR + 8)}`,
      },
      { p: 0.66, svg: `${row(29, 96, 240, light.land[2])}${ground(light.land[1], FAR + 12)}` },
      { p: 1, svg: `<path d="M-900-20q450-12 900-4t900-6v900h-1800z" fill="${light.land[2]}"/>` },
      {
        p: 1.25,
        front: true,
        svg: `<path d="M-420 60q20-60 70-52-30 14-34 60zM-400 70q50-60 96-26-44-4-70 40zM300 70q-20-70 40-86-14 40 8 84zM330 70q40-66 104-40-50 6-70 46z" fill="${mix(light.land[2], "#0a1418", 0.4)}"/>`,
      },
    ];
  },
  mountain: ({ light }) => {
    const snow = mix("#f5f7f8", light.shade[0], light.shade[1] * 0.8);
    return [
      {
        p: 0.1,
        svg: peaks(dice(4), 165, 190, mix(light.air, light.shade[0], 0.22), mix(snow, light.air, 0.3)),
      },
      {
        p: 0.26,
        svg: `${peaks(dice(19), 105, 150, mix(light.air, light.shade[0], 0.44), snow)}${ground(light.land[0], FAR + 4)}`,
      },
      { p: 0.6, svg: ridge(dice(6), FAR + 22, 22, 220, light.land[1]) },
      { p: 1, svg: `<path d="M-900-18q450-16 900-4t900-8v900h-1800z" fill="${light.land[2]}"/>` },
    ];
  },
  desert: ({ light, lit }) => [
    { p: 0.14, svg: ridge(dice(41), FAR, 34, 300, mix(light.air, lit("#d9a566"), 0.5)) },
    { p: 0.4, svg: ridge(dice(23), FAR + 14, 34, 380, lit("#dcab6b")) },
    {
      p: 1,
      svg: `<path d="M-900-18q300-26 700-2t1100-12v900h-1800z" fill="${lit("#cf9858")}"/><path d="M-900 20q500-30 900-4t900-10v900h-1800z" fill="${lit("#bd8447")}"/>`,
    },
  ],
  sky: ({ light, move }) => {
    const puff = (x, y, s, o) =>
      `<path transform="translate(${x} ${y}) scale(${s})" d="M-52 14q-16-2-12-16q4-10 18-8q6-20 28-16q18-12 34 6q22-4 24 14q14 16-6 20z" fill="${light.time === "night" ? "#4a608a" : "#fffaf0"}" opacity="${o}"/>`;
    const slide = (inner, x, sec) =>
      move.loop(
        sec,
        [
          [0, { x }],
          [1, { x: -x }],
        ],
        inner,
        0,
        true,
      );
    return [
      {
        p: 0.12,
        svg: slide(
          [-260, -90, 80, 250].map((x, i) => puff(x, -150 + (i % 2) * 60, 0.8, 0.5)).join(""),
          40,
          40,
        ),
      },
      {
        p: 0.4,
        svg: slide([-330, -60, 210].map((x, i) => puff(x, -30 - (i % 2) * 120, 1.9, 0.75)).join(""), 120, 22),
      },
      { p: 1.15, front: true, svg: slide([-300, 160].map((x) => puff(x, 40, 2.6, 0.85)).join(""), 200, 16) },
    ];
  },
};

export function sky({ light, W, H, id }) {
  const roll = dice(11);
  const stars =
    light.time === "night" && light.weather === "clear"
      ? Array.from(
          { length: 80 },
          () =>
            `<circle cx="${(roll() * W).toFixed(0)}" cy="${(roll() ** 1.4 * H * 0.6).toFixed(0)}" r="${(0.8 + roll() * 1.5).toFixed(1)}" opacity="${(0.3 + roll() * 0.7).toFixed(2)}"/>`,
        ).join("")
      : "";
  return `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${light.sky[0]}"/><stop offset=".68" stop-color="${light.sky[1]}"/></linearGradient><rect width="${W}" height="${H}" fill="url(#${id})"/><g fill="#fff">${stars}</g>`;
}

export function weather({ light, W, H, move }) {
  const roll = dice(63);
  const falling = (inner, sec, slope) =>
    move.loop(
      sec,
      [
        [0, { x: slope, y: -H }],
        [1, { x: 0, y: 0 }],
      ],
      `<g>${inner}</g><g transform="translate(${-slope} ${H})">${inner}</g>`,
      0,
      true,
    );
  if (light.weather === "rain") {
    const drops = (n, long) =>
      Array.from(
        { length: n },
        () => `M${(roll() * (W + 200) - 100).toFixed(0)} ${(roll() * H).toFixed(0)}l${-long * 0.18} ${long}`,
      ).join("");
    return `<g fill="none" stroke="#dbe8ef" stroke-linecap="round">${falling(`<path d="${drops(90, 46)}" stroke-width="2" opacity=".35"/>`, 0.7, H * 0.18)}${falling(`<path d="${drops(40, 84)}" stroke-width="3.200" opacity=".4"/>`, 0.5, H * 0.18)}</g>`;
  }
  if (light.weather === "snow") {
    const flakes = (n, r) =>
      Array.from(
        { length: n },
        () =>
          `<circle cx="${(roll() * (W + 200) - 100).toFixed(0)}" cy="${(roll() * H).toFixed(0)}" r="${(r * (0.6 + roll() * 0.7)).toFixed(1)}"/>`,
      ).join("");
    return `<g fill="#fff">${falling(`<g opacity=".7">${flakes(70, 3.5)}</g>`, 9, 60)}${falling(`<g opacity=".9">${flakes(30, 7)}</g>`, 6, -90)}</g>`;
  }
  if (light.weather === "fog") {
    const band = (y, h, o, x, sec) =>
      move.loop(
        sec,
        [
          [0, { x: -x }],
          [0.5, { x }],
          [1, { x: -x }],
        ],
        `<ellipse cx="${W / 2}" cy="${H * y}" rx="${W * 0.9}" ry="${H * h}" fill="${light.air}" opacity="${o}"/>`,
      );
    return `${band(0.55, 0.14, 0.45, W * 0.06, 14)}${band(0.72, 0.12, 0.5, W * 0.08, 11)}${band(0.95, 0.16, 0.45, W * 0.05, 17)}`;
  }
  return "";
}
