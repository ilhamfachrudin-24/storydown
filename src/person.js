// People. Feet stand on 0,0, a grown-up is 100 high and looks to the right.
import { mix } from "./colour.js";

const LOOK = {
  man: { hair: "#2e2622", skin: "#c98f66", wear: { shirt: "#6d8fa3" }, legs: "#39404f" },
  woman: { hair: "#33211c", skin: "#d6a077", wear: { shirt: "#c98a4b" }, legs: "#4b4560", long: true },
  boy: { hair: "#2a211d", skin: "#c98f66", wear: { shirt: "#d9a13b" }, legs: "#4d6a86", child: true },
  girl: {
    hair: "#3a241b",
    skin: "#d6a077",
    wear: { dress: "#d9705f" },
    legs: "#d6a077",
    long: true,
    child: true,
  },
  grandfather: {
    hair: "#dcd8cf",
    skin: "#bf8a63",
    wear: { coat: "#4e5b52" },
    legs: "#3d3a40",
    beard: true,
    stoop: true,
  },
  grandmother: {
    hair: "#dcd8cf",
    skin: "#cf9c75",
    wear: { dress: "#7a5a80" },
    legs: "#5b4a52",
    bun: true,
    stoop: true,
  },
  person: { hair: "#3b2d26", skin: "#b57f58", wear: { shirt: "#7f9a78" }, legs: "#444150" },
};

const limb = (x, y, length, angle, width, colour, end = "") =>
  `<g transform="translate(${x} ${y}) rotate(${angle})"><path d="M0 0v${length}" stroke="${colour}" stroke-width="${width}" stroke-linecap="round"/>${end}</g>`;

export function person(one, k, variant = 0) {
  const base = LOOK[one.id];
  const old = one.age === "old" && !["grandfather", "grandmother"].includes(one.id);
  const look = {
    ...base,
    ...(old
      ? {
          hair: "#d8d3c8",
          stoop: true,
          beard: one.id === "man",
          bun: one.id === "woman",
          long: false,
          wear: { coat: "#4e5b6b" },
        }
      : {}),
  };
  // several people in one group must not look like copies
  const vary = (c) => (variant ? mix(c, ["#8a5a44", "#3f6f7a", "#a08a4a", "#6b4a6e"][variant % 4], 0.45) : c);
  const asked = Object.fromEntries(Object.entries(one.wear).map(([n, c]) => [n, c ? k.hue(c) : null]));
  const body =
    ["coat", "dress", "shirt"].find((n) => n in asked) ??
    ["coat", "dress", "shirt"].find((n) => n in look.wear);
  const cloth = k.tone(
    asked[body] ?? vary(look.wear[body] ?? { coat: "#58687a", dress: "#a4586a", shirt: "#7f9a78" }[body]),
  );
  const dark = mix(cloth, "#15131c", 0.22);
  const skin = k.tone(variant % 3 === 1 ? mix(look.skin, "#6b4028", 0.3) : look.skin);
  const hair = k.tone(variant ? mix(look.hair, "#6b4a34", (variant % 3) * 0.25) : look.hair);
  const legs = k.tone(vary(look.legs));
  const shoe = k.tone("#2b2730");
  const { pose } = one;
  const going = pose === "walk" || pose === "run";
  const pace = pose === "run" ? 0.56 : 1;
  const swing = pose === "run" ? 40 : 24;
  const sway = (x, y, much, inner, delay = 0) =>
    `<g transform="translate(${x} ${y})">${k.move.loop(
      pace,
      [
        [0, { r: much }],
        [0.5, { r: -much }],
        [1, { r: much }],
      ],
      inner,
      delay,
    )}</g>`;

  const foot = (y) => `<path d="M-3.500 ${y - 1.5}h7q4 0 4.500 4h-11.500z" fill="${shoe}"/>`;
  const leg = `<path d="M0 0v42" stroke="${legs}" stroke-width="8.500" stroke-linecap="round"/>${foot(43)}`;
  const drop = pose === "sit" ? 46 - (one.seat ?? 24) : 0; // how far the hips come down
  let low;
  if (pose === "sit") {
    low = `<path d="M-2-45h18v22" fill="none" stroke="${mix(legs, "#15131c", 0.2)}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><path d="M0-45h21v22" fill="none" stroke="${legs}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><g transform="translate(21 -22)">${foot(2)}</g>`;
  } else if (going) {
    low = sway(-3, -46, -swing, leg) + sway(3, -46, swing, leg);
  } else {
    low = `<g transform="translate(-4.500 -46)">${leg}</g><g transform="translate(4.500 -46)">${leg}</g>`;
  }

  const hem = { coat: -34, shirt: -44, dress: -24 }[body];
  const flare = { coat: 14, shirt: 11.5, dress: 18 }[body];
  const seated = pose === "sit";
  const torso = `<path d="M-6-79q-6 1-7 8l${seated ? "0 31h25l-1-31" : `${13 - flare} ${hem + 71}h${flare * 2}l${13 - flare} ${-(hem + 71)}`}q-1-7-7-8z" fill="${cloth}"/>${
    body === "coat"
      ? `<path d="M1-77v${seated ? 36 : hem + 77}" stroke="${dark}" stroke-width="1.200"/><path d="M4.200-66h.1M4.200-57h.1M4.200-48h.1" stroke="${dark}" stroke-width="2" stroke-linecap="round"/>`
      : ""
  }<path d="M-13-71l${seated ? "0 31h5l2-34" : `${13 - flare} ${hem + 71}h6l3-${hem + 75}`}z" fill="${dark}" opacity=".55"/>`;

  // arms: the back one, and the front one that may hold something
  const hand = `<circle cy="29" r="3.900" fill="${skin}"/>`;
  const plain = (c) => `<path d="M0 0v25" stroke="${c}" stroke-width="7" stroke-linecap="round"/>${hand}`;
  const bent = `<path d="M0 0l2.500 14 11-1" fill="none" stroke="${cloth}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="17" cy="12.500" r="3.900" fill="${skin}"/>`;
  let back = limb(-10, -72, 25, 7, 7, dark, hand);
  let front = limb(10, -72, 25, -7, 7, cloth, hand);
  if (going) {
    back = sway(-9, -72, swing, plain(dark));
    front = sway(9, -72, -swing, plain(cloth));
  }
  if (one.held) {
    const { svg, high, hang } = one.held;
    front = `<g transform="translate(9 -72)">${hang ? `<g transform="translate(17 ${12 + hang})">${svg}</g>` : ""}${bent}${hang ? "" : `<g transform="translate(17 14) ${high === "tilt" ? "rotate(-16) scale(1.300)" : ""}">${svg}</g>`}</g>`;
    if (!high && !hang) {
      front = `<g transform="translate(9 -72)"><g transform="translate(17 9.500)">${svg}</g>${bent}</g>`;
    }
  } else if (pose === "wave") {
    front = `<g transform="translate(10 -73)">${k.move.loop(
      0.9,
      [
        [0, { r: -150 }],
        [0.5, { r: -120 }],
        [1, { r: -150 }],
      ],
      plain(cloth),
    )}</g>`;
  } else if (seated) {
    front = limb(9, -71, 23, -42, 7, cloth, `<circle cy="27" r="3.900" fill="${skin}"/>`);
  }

  // the head
  const cover = "hijab" in asked;
  const veil = k.tone(asked.hijab ?? "#7fa6a0");
  const tuft = look.long && !cover ? `<path d="M-10-90q-2 14-1 22q9 4 17 1q4-10 3-22z" fill="${hair}"/>` : "";
  const bun = look.bun && !cover ? `<circle cx="-9" cy="-97" r="4.600" fill="${hair}"/>` : "";
  const blink = (x) =>
    `<g transform="translate(${x} -90)">${k.move.loop(
      4.3,
      [
        [0, { sy: 1 }],
        [0.94, { sy: 1 }],
        [0.97, { sy: 0.1 }],
        [1, { sy: 1 }],
      ],
      pose === "sleep"
        ? `<path d="M-1.400 0q1.400 1.200 2.800 0" stroke="#2a1d1a" stroke-width=".7" fill="none"/>`
        : `<ellipse rx=".95" ry="1.350" fill="#2a1d1a"/>`,
    )}</g>`;
  const mouth =
    { happy: "M-.5-84.600q2.800 3 5.800 0", sad: "M-.2-83q2.600-2 5.200 0" }[one.mood] ?? "M.4-84h4";
  const face = `<path d="M-3.400-83h6.800v6q-3.400 3-6.800 0z" fill="${mix(skin, "#4a2418", 0.25)}"/><ellipse cy="-90" rx="8.200" ry="9.400" fill="${skin}"/>${cover ? "" : `<circle cx="-7.600" cy="-89.500" r="1.900" fill="${mix(skin, "#4a2418", 0.18)}"/>`}${blink(-0.4)}${blink(5)}<path d="M3-89.500q1.500 2 .2 2.700" stroke="${mix(skin, "#4a2418", 0.45)}" stroke-width=".7" fill="none" stroke-linecap="round"/><path d="${mouth}" stroke="${mix(skin, "#4a1414", 0.65)}" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="${one.mood === "sad" ? "M-2.400-93.400q1.800-.6 3.200-1.700M3.800-95q1.300 1.200 3 1.700" : "M-2.300-94.200q1.700-1.500 3.500-.8M3.700-95q1.700-.7 3.100.7"}" stroke="${mix(hair, "#3a2a24", 0.35)}" stroke-width=".9" stroke-linecap="round" fill="none"/>${one.mood === "sad" ? `<path d="M5.600-88q1.600 3 0 3.600q-1.500-.7 0-3.600z" fill="#a9d4e8"/>` : ""}`;
  const top = look.long
    ? `<path d="M-9.600-86q-3-15 9.600-15.500q11 .5 9 11.500q-3-5-9-6.500q-5 3-6.500 10.500z" fill="${hair}"/>`
    : `<path d="M-9-89q-2-13 9-13q10.500.5 9 9q-4-3.500-12-3q-2.500 3-3 7z" fill="${hair}"/>`;
  const beard =
    look.beard && !cover
      ? `<path d="M-7.800-86.500q3 4 6.500 2.200q4-1.800 8 .2q1 7-5 9.800q-8 .4-9.500-12.200z" fill="${hair}"/>`
      : "";
  const shawl = cover
    ? `<path fill-rule="evenodd" d="M-11.500-88q0-15 12-15q11 .5 11 13q-1 9-1 12q4 4 3 11q-13 5-28 0q-1-8 3-11zM-6-90q-.5 9 7 10.500q7-2 7-10.500q-1-7-7-7.500q-6 .5-7 7.500z" fill="${veil}"/><path d="M-12-70q12 5 24 1" stroke="${mix(veil, "#15131c", 0.25)}" fill="none"/>`
    : "";
  const hatC = k.tone(asked.hat ?? "#6b4a3a");
  const hat =
    "hat" in asked
      ? `<path d="M-8-97q0-11 8.500-11t8.500 11z" fill="${hatC}"/><rect x="-13" y="-98.500" width="27" height="3" rx="1.500" fill="${mix(hatC, "#15131c", 0.25)}"/>`
      : "";
  const scarfC = k.tone(asked.scarf ?? "#c8372d");
  const scarf =
    "scarf" in asked
      ? `<path d="M-8-80q8 5 17 0v5q-8 4-17 0z" fill="${scarfC}"/><path d="M4-76l4 18h-6l-3-17z" fill="${mix(scarfC, "#15131c", 0.2)}"/>`
      : "";
  const head = `${tuft}${bun}${face}${cover ? "" : top}${beard}${shawl}${hat}`;
  const nod = `<g transform="translate(0 -76)">${k.move.loop(
    3.7,
    [
      [0, { r: -0.8 }],
      [0.5, { r: 1.2 }],
      [1, { r: -0.8 }],
    ],
    `<g transform="translate(0 76)${look.child ? " translate(0 -76) scale(1.220) translate(0 76)" : ""}">${head}</g>`,
  )}</g>`;
  const lean = (look.stoop ? 6 : 0) + (pose === "run" ? 9 : 0);
  const breath = k.move.loop(
    going ? pace / 2 : 3.3,
    [
      [0, { y: 0 }],
      [0.5, { y: going ? -1.6 : -0.5 }],
      [1, { y: 0 }],
    ],
    `${back}${torso}${scarf ? "" : ""}${nod}${scarf}${front}`,
  );
  const all = `<g transform="translate(0 ${drop})">${low}<g transform="translate(0 -46) rotate(${lean}) translate(0 46)">${breath}</g></g>`;
  const size = look.child ? 0.7 : one.age === "young" ? 0.92 : 1;
  const lying = pose === "sleep" ? `translate(-42 ${-(one.lie ?? 9)}) rotate(-90) translate(0 88) ` : "";
  return {
    svg: `<g transform="${lying}scale(${size})">${all}</g>`,
    h: 104 * size - drop * size,
    size,
    drop: drop * size,
  };
}
