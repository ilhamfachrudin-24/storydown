// From plain lines to a film: a list of shots with everything the drawing needs to know.
import en from "./lang/en.js";
import id from "./lang/id.js";
import { THINGS } from "./things/index.js";

export const LANGUAGES = { en, id };
export const SHAPES = { "16:9": [1600, 900], "9:16": [900, 1600], "1:1": [1080, 1080], "4:5": [1080, 1350] };

// The groups that hold several names, and the groups that are only a list of words
const NAMED = [
  "time",
  "weather",
  "place",
  "prep",
  "colour",
  "number",
  "age",
  "mood",
  "wear",
  "person",
  "verb",
  "thing",
];
const PLAIN = ["article", "joiner", "he"];
const books = new Map();
function bookOf(lang) {
  if (!books.has(lang)) {
    const book = new Map();
    const add = (word, kind, id) => book.has(word) || book.set(word, { kind, id });
    for (const kind of NAMED) {
      for (const [id, words] of Object.entries(lang[kind])) {
        words.forEach((w) => add(w, kind, id));
      }
    }
    PLAIN.forEach((kind) => lang[kind].forEach((w) => add(w, kind, w)));
    books.set(lang, book);
  }
  return books.get(lang);
}

const WORD = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;
const lower = (s) => s.toLowerCase().trim();

// Every known word of a sentence, the longest name first: "palm tree" is one thing, not two
function read(text, lang) {
  const book = bookOf(lang);
  const words = [...text.matchAll(WORD)].map((m) => ({
    w: lower(m[0]),
    at: m.index,
    end: m.index + m[0].length,
  }));
  const found = [];
  for (let i = 0; i < words.length;) {
    let hit = null;
    for (let n = Math.min(3, words.length - i); n > 0 && !hit; n--) {
      const run = words.slice(i, i + n);
      const name = run.map((x) => x.w).join(" ");
      const entry =
        book.get(name) ??
        (n === 1
          ? lang
              .singular(name)
              .map((s) => book.get(s))
              .find(Boolean)
          : null);
      if (entry) {
        const many = n === 1 && !book.has(name) && ["person", "thing"].includes(entry.kind);
        hit = { ...entry, many, word: name, at: run[0].at, end: run[n - 1].end, n };
      }
    }
    found.push(hit ?? { kind: "unknown", word: words[i].w, at: words[i].at, end: words[i].end, n: 1 });
    i += hit?.n ?? 1;
  }
  return found;
}

const languageOf = (text) => {
  const known = (l) => read(text, l).filter((t) => !["unknown", "number"].includes(t.kind)).length;
  return Object.values(LANGUAGES).sort((a, b) => known(b) - known(a))[0];
};

const find = (group, word) => Object.keys(group).find((id) => group[id].includes(word));

// "Shot 2, 4s, close, push in" in any order
function settings(head, lang, shot, notes) {
  let known = 0;
  const strange = [];
  for (const piece of head.split(",").map(lower).filter(Boolean)) {
    const time = piece.match(/^(\d+(?:\.\d+)?)\s*(?:s|sec|secs|seconds?|detik)$/);
    const size = find(lang.size, piece);
    const camera = find(lang.camera, piece);
    if (time) {
      shot.sec = Math.min(60, Math.max(0.5, Number(time[1])));
    } else if (size) {
      shot.size = size;
    } else if (camera) {
      shot.camera = camera;
    } else if (lang.fade.includes(piece)) {
      shot.fade = true;
    } else if (!/^(?:[\p{L}]+\s*)?\d+[a-z]?$/u.test(piece)) {
      strange.push(piece);
      continue;
    }
    known++;
  }
  if (!known) {
    return false;
  }
  strange.forEach((s) => notes.push(`“${s}” is not a size, a camera move or a time, so it was skipped.`));
  return true;
}

// What stands in the picture. `memory` keeps clothes and colours, so a person looks the same in the next shot.
function cast(tokens, lang, memory, notes) {
  const all = [];
  const shot = {};
  let next = {};
  let last = null;
  let worn = null;
  const person = (id, extra = {}) => {
    const one = {
      kind: "person",
      id,
      wear: {},
      count: next.count ?? 1,
      prep: next.prep,
      age: next.age,
      mood: next.mood,
      fresh: next.fresh,
      ...extra,
    };
    all.push(one);
    last = one;
    worn = null;
    next = {};
  };
  let gap = null; // a noun that nobody can draw yet: "a violin"
  const missed = () => {
    if (gap?.word) {
      notes.push(`There is no drawing for “${gap.word}” yet.`);
      shot.missing = [...(shot.missing ?? []), gap.word];
    }
    gap = null;
  };
  for (const t of tokens) {
    if (t.kind === "unknown") {
      if (gap) {
        gap.word = t.word;
      }
      continue;
    }
    if (["thing", "person", "place", "wear", "time", "weather"].includes(t.kind)) {
      gap = null;
    } else if (!["colour", "age", "mood", "number"].includes(t.kind)) {
      missed();
    }
    if (t.kind === "article") {
      gap = {};
      next.fresh = lang.fresh.includes(t.id);
    } else if (t.kind === "number") {
      next.count = Number(t.id);
    } else if (t.kind === "colour") {
      if (lang.colourAfter && (worn || last)) {
        worn ? (last.wear[worn] = t.id) : last.kind === "thing" && (last.colour = t.id);
      } else {
        next.colour = t.id;
      }
    } else if (t.kind === "age" || t.kind === "mood") {
      const behind = last?.kind === "person" && (lang.colourAfter || (t.kind === "mood" && !gap));
      (behind ? last : next)[t.kind] = t.id;
    } else if (t.kind === "prep") {
      next.prep = t.id;
    } else if (["time", "weather", "place"].includes(t.kind)) {
      shot[t.kind] = t.id;
      next = {};
    } else if (t.kind === "person") {
      const several = t.many || lang.several.includes(t.word);
      person(t.id, { count: next.count ?? (several ? 3 : 1), mixed: several || next.count > 1 });
    } else if (t.kind === "he") {
      memory.last &&
        person(memory.last.id, {
          ...memory.last,
          wear: { ...memory.last.wear },
          mood: next.mood,
          count: memory.last.count,
        });
    } else if (t.kind === "wear") {
      if (last?.kind === "person") {
        last.wear[t.id] = next.colour ?? last.wear[t.id] ?? "";
        worn = t.id;
      }
      next = {};
    } else if (t.kind === "verb") {
      const people = all.filter((x) => x.kind === "person" && !x.verb);
      // "a man and a girl walk" is said about both
      (people.length ? people : [last]).forEach((x) => x && (x.verb = t.id));
    } else if (t.kind === "thing") {
      const it = THINGS[t.id];
      if (last?.id === t.id && last.kind === "thing" && !next.prep) {
        continue; // "a cup of coffee" is one cup
      }
      const who = all.findLast((x) => x.kind === "person");
      const one = {
        kind: "thing",
        id: t.id,
        colour: next.colour,
        count: next.count ?? (t.many ? 3 : 1),
        prep: next.prep,
        fresh: next.fresh,
      };
      if (who && it.ride && !next.prep && who.verb === "go") {
        one.prep = "in"; // "drives a car", "rides a bicycle"
      }
      if (t.id === "house" && next.prep === "in") {
        // somebody in a house is seen inside it
        shot.place = "room";
        next = {};
        continue;
      }
      const looksAt = who?.verb === "look" && ["phone", "book", "letter"].includes(t.id);
      if (who && it.held && (next.prep === "with" || looksAt) && !who.holds) {
        who.holds = { ...one, prep: "with" };
      } else {
        all.push(one);
      }
      last = one;
      worn = null;
      next = {};
    }
  }
  missed();
  for (const x of all) {
    const key = `${x.id}${x.age === "old" ? " old" : ""}`;
    const before = x.fresh ? null : memory.get(key);
    if (x.kind === "person") {
      x.wear = { ...before?.wear, ...x.wear };
    } else {
      x.colour ??= before?.colour;
    }
    memory.set(key, x);
  }
  memory.last = all.find((x) => x.kind === "person") ?? memory.last;
  return { ...shot, cast: all };
}

export function parse(text) {
  const film = { title: "", shape: "16:9", language: "en", shots: [] };
  const lines = String(text ?? "")
    .replaceAll("\r", "")
    .split("\n");
  const header = (name) =>
    lines.map((l) => l.match(new RegExp(`^\\s*${name}\\s*:\\s*(.+)$`, "i"))?.[1]?.trim()).find(Boolean);
  const asked = lower(header("language") ?? "");
  const lang =
    LANGUAGES[asked] ??
    Object.values(LANGUAGES).find((l) => lower(l.name) === asked) ??
    languageOf(lines.filter((l) => !/^\s*(["“>#]|\/\/)/.test(l)).join("\n"));
  film.language = Object.keys(LANGUAGES).find((k) => LANGUAGES[k] === lang);
  film.shape = SHAPES[header("shape")] ? header("shape") : film.shape;
  film.title = header("title") ?? "";
  const memory = new Map();
  let now = { time: "day", weather: "clear", place: "" };

  lines.forEach((line, row) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("//") || /^(title|shape|language)\s*:/i.test(trimmed)) {
      return;
    }
    if (trimmed.startsWith("#")) {
      film.title ||= trimmed.replace(/^#+\s*/, "");
      return;
    }
    const spoken = trimmed.match(/^(?:>\s*|["“])(.+?)["”]?$/);
    if (spoken) {
      const shot = film.shots.at(-1);
      if (shot) {
        shot.say = [shot.say, spoken[1]].filter(Boolean).join(" ");
      }
      return;
    }
    const notes = [];
    const shot = { line: row, sec: 3, size: "wide", camera: "still", fade: false, say: "", notes };
    const colon = line.indexOf(":");
    const headed = colon > 0 && settings(line.slice(0, colon), lang, shot, notes);
    const from = headed ? colon + 1 : 0;
    const body = line.slice(from);
    const tokens = read(body, lang);
    const seen = cast(tokens, lang, memory, notes);
    // the day, the weather and the place stay as they are until the text changes them
    const things = seen.cast.filter((x) => x.kind === "thing").map((x) => THINGS[x.id]);
    const home = things.find((x) => x.home && (!now.place || !x.home.includes(now.place)))?.home[0];
    const place = seen.place ?? home ?? (now.place || "studio");
    const weather =
      seen.weather ??
      ((place === now.place || !seen.place) && (!seen.time || seen.time === now.time)
        ? now.weather
        : "clear");
    now = { time: seen.time ?? now.time, weather, place };
    Object.assign(shot, now, {
      n: film.shots.length + 1,
      text: body.trim(),
      cast: seen.cast,
      missing: seen.missing ?? [],
      marks: [
        ...(headed ? [{ at: 0, end: colon, kind: "camera" }] : []),
        ...tokens
          .filter((t) =>
            ["time", "weather", "place", "person", "thing", "verb", "wear", "colour", "mood", "age"].includes(
              t.kind,
            ),
          )
          .map((t) => ({ at: t.at + from, end: t.end + from, kind: t.kind })),
      ],
    });
    if (film.shots.length < 60) {
      film.shots.push(shot);
    }
  });
  let at = 0;
  film.shots.forEach((s) => {
    s.start = at;
    at += s.sec;
  });
  film.sec = at;
  return film;
}
