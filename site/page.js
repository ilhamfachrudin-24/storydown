// The page: a script on the left, the film on the right.
import { film, parse, sheet } from "../src/index.js";
import { LANGUAGES, SHAPES } from "../src/parse.js";

const $ = (id) => document.getElementById(id);
const EXAMPLES = {
  lighthouse: "The Last Light",
  "rainy-ride": "The Rainy Ride",
  letter: "The Letter",
  "coffee-ad": "Monday, 6 a.m.",
  "cahaya-terakhir": "Cahaya Terakhir (Indonesia)",
};
const KEEP = "storydown-text";
const text = $("text");
const screen = $("screen");
let it = parse("");
let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
let animations = [];
let from = { film: 0, clock: 0 }; // where the film was when the clock said that

const now = () =>
  it.sec ? (playing ? from.film + (performance.now() - from.clock) / 1000 : from.film) % it.sec : 0;
const esc = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

function goTo(second) {
  from = { film: second, clock: performance.now() };
  for (const a of animations) {
    a.currentTime = second * 1000;
    playing ? a.play() : a.pause();
  }
  $("play").textContent = playing ? "Pause" : "Play";
}

function mark() {
  const lines = text.value.split("\n");
  const byLine = new Map(it.shots.map((s) => [s.line, s.marks]));
  $("marks").innerHTML = `${lines
    .map((line, i) => {
      let at = 0;
      let out = "";
      for (const m of byLine.get(i) ?? []) {
        out += `${esc(line.slice(at, m.at))}<mark class="${m.kind}">${esc(line.slice(m.at, m.end))}</mark>`;
        at = m.end;
      }
      return out + esc(line.slice(at));
    })
    .join("\n")}\n`;
}

let pictures = [];
function strip() {
  pictures.forEach((u) => URL.revokeObjectURL(u));
  pictures = [];
  $("strip").innerHTML = "";
  it.shots.forEach((s) => {
    const url = URL.createObjectURL(
      new Blob([film(it, { moment: s.start + s.sec / 2, id: `t${s.n}`, captions: false })], {
        type: "image/svg+xml",
      }),
    );
    pictures.push(url);
    const li = document.createElement("li");
    li.innerHTML = `<button type="button" aria-label="Go to shot ${s.n}"><img src="${url}" alt=""></button>`;
    li.firstChild.onclick = () => goTo(s.start + 0.001);
    $("strip").append(li);
  });
}

// the words of the language that somebody writes in
function list() {
  if ($("words").lang === it.language) {
    return;
  }
  $("words").lang = it.language;
  $("words").innerHTML = [
    ["thing", "Things"],
    ["person", "People"],
    ["wear", "Clothes"],
    ["verb", "Actions"],
    ["place", "Places"],
    ["time", "Time"],
    ["weather", "Weather"],
    ["mood", "Mood"],
    ["colour", "Colours"],
    ["size", "How close"],
    ["camera", "Camera moves"],
  ]
    .map(
      ([k, name]) =>
        `<div><h3>${name}</h3><p>${Object.values(LANGUAGES[it.language][k])
          .map((w) => w[0])
          .join(", ")}</p></div>`,
    )
    .join("");
}

function draw(second = 0) {
  it = parse(text.value);
  mark();
  list();
  screen.innerHTML = film(it, { id: "f" });
  animations = screen.firstChild.getAnimations({ subtree: true });
  goTo(Math.min(second, Math.max(0, it.sec - 0.01)));
  $("notes").innerHTML = it.shots
    .flatMap((s) => s.notes.map((n) => `<li>Shot ${s.n}: ${esc(n)}</li>`))
    .join("");
  try {
    localStorage.setItem(KEEP, text.value);
  } catch {
    // a private window: the text lives until the tab is closed
  }
}

// while somebody writes, the film shows the shot of that line
let wait = 0;
let later = 0;
text.addEventListener("input", () => {
  clearTimeout(wait);
  clearTimeout(later);
  mark();
  wait = setTimeout(() => {
    const line = text.value.slice(0, text.selectionStart).split("\n").length - 1;
    const shot = parse(text.value).shots.findLast((s) => s.line <= line);
    draw(shot ? shot.start + 0.001 : 0);
  }, 250);
  later = setTimeout(strip, 700);
});

(function tick() {
  const t = now();
  if (document.activeElement !== $("seek") || playing) {
    $("seek").value = it.sec ? (t / it.sec) * 1000 : 0;
  }
  $("clock").textContent = `${t.toFixed(1)} of ${it.sec} s`;
  const n = it.shots.findIndex((s) => t < s.start + s.sec);
  [...$("strip").children].forEach((li, i) => {
    const here = String(i === n);
    if (li.firstChild.getAttribute("aria-current") !== here) {
      li.firstChild.setAttribute("aria-current", here);
    }
  });
  requestAnimationFrame(tick);
})();

$("play").onclick = () => {
  const t = now();
  playing = !playing;
  goTo(t);
};
$("seek").oninput = (e) => {
  playing = false;
  goTo((e.target.value / 1000) * it.sec * 0.9999);
};

// ---- saving ----
const say = (words) => ($("said").textContent = words);
const fileName = () =>
  (it.title || "storyboard")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "") || "storyboard";
function save(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  say(`Saved as ${name}`);
}
async function picture(svg) {
  const img = new Image();
  img.src = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    await img.decode();
  } finally {
    URL.revokeObjectURL(img.src);
  }
  return img;
}
$("save-svg").onclick = () => save(new Blob([film(it)], { type: "image/svg+xml" }), `${fileName()}.svg`);
$("save-sheet").onclick = async () => {
  const img = await picture(sheet(it));
  const c = Object.assign(document.createElement("canvas"), {
    width: img.width * 1.5,
    height: img.height * 1.5,
  });
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  c.toBlob((b) => save(b, `${fileName()}-sheet.png`), "image/png");
};
$("save-video").onclick = async (e) => {
  const kind = ["video/mp4;codecs=avc1.640028", "video/mp4", "video/webm;codecs=vp9", "video/webm"].find(
    (k) => window.MediaRecorder?.isTypeSupported(k),
  );
  if (!kind || !it.shots.length) {
    say(kind ? "Write a shot first." : "This browser cannot save video. Try Chrome, Edge or Safari.");
    return;
  }
  const button = e.currentTarget;
  button.disabled = true;
  const work = it;
  const [W, H] = SHAPES[work.shape];
  const small = 1280 / Math.max(W, H);
  const c = Object.assign(document.createElement("canvas"), {
    width: Math.round((W * small) / 2) * 2,
    height: Math.round((H * small) / 2) * 2,
  });
  const g = c.getContext("2d");
  const show = async (t) =>
    g.drawImage(await picture(film(work, { moment: t, id: "v" })), 0, 0, c.width, c.height);
  try {
    await show(0);
    const parts = [];
    const recorder = new MediaRecorder(c.captureStream(30), { mimeType: kind, videoBitsPerSecond: 8e6 });
    recorder.ondataavailable = (x) => x.data.size && parts.push(x.data);
    const done = new Promise((r) => (recorder.onstop = r));
    recorder.start();
    const start = performance.now();
    for (let t = 0; t < work.sec; t = (performance.now() - start) / 1000) {
      await show(t);
      say(`Recording, ${Math.round((t / work.sec) * 100)}%. Keep this tab open.`);
      await new Promise(requestAnimationFrame);
    }
    recorder.stop();
    await done;
    save(
      new Blob(parts, { type: kind.split(";")[0] }),
      `${fileName()}.${kind.includes("mp4") ? "mp4" : "webm"}`,
    );
  } catch {
    say("The video could not be saved. The moving SVG still works.");
  } finally {
    button.disabled = false;
  }
};

// the whole script travels in the link, after the #, which a browser never sends to a server
const pack = (s) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(s)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
const unpack = (s) =>
  new TextDecoder().decode(
    Uint8Array.from(atob(s.replaceAll("-", "+").replaceAll("_", "/")), (x) => x.charCodeAt(0)),
  );
$("copy").onclick = async () => {
  const link = `${location.href.split("#")[0]}#${pack(text.value)}`;
  try {
    await navigator.clipboard.writeText(link);
    say("Link copied. It holds your whole script.");
  } catch {
    history.replaceState(null, "", link);
    say("The link is in the address bar now.");
  }
};

// ---- the start ----

$("example").innerHTML = `<option value="">an example</option>${Object.entries(EXAMPLES)
  .map(([k, n]) => `<option value="${k}">${n}</option>`)
  .join("")}`;
async function open(name) {
  text.value = (await (await fetch(`examples/${name}.txt`)).text()).trimEnd();
  draw();
  strip();
}
$("example").onchange = async (e) => {
  const name = e.target.value;
  e.target.value = "";
  if (name) {
    await open(name);
    say("");
  }
};
let first = "";
try {
  first = location.hash.length > 1 ? unpack(location.hash.slice(1)) : (localStorage.getItem(KEEP) ?? "");
} catch {
  // a broken link: start with the example
}
if (first.trim()) {
  text.value = first;
  draw();
  strip();
} else {
  open("lighthouse");
}
