import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { film, parse, sheet, storydown } from "../src/index.js";
import { LANGUAGES, SHAPES } from "../src/parse.js";
import { PLACES } from "../src/places.js";
import { THINGS } from "../src/things/index.js";

const one = (text) => parse(text).shots[0];
const names = (s) => s.cast.map((x) => x.id);
// every tag that opens must close, and no sum may have gone wrong
function sound(svg) {
  const open = [];
  for (const [, end, name, , self] of svg.matchAll(/<(\/?)([a-zA-Z]+)((?:"[^"]*"|[^">])*?)(\/?)>/g)) {
    if (end) {
      assert.equal(open.pop(), name);
    } else if (!self) {
      open.push(name);
    }
  }
  assert.deepEqual(open, []);
  assert.doesNotMatch(svg, /NaN|undefined|Infinity|\[object/);
}

test("the settings may come in any order", () => {
  for (const line of [
    "Shot 2, 4s, close, push in: a boat",
    "push in, close, 4 seconds: a boat",
    "CLOSE-UP, 4s, dolly in: a boat",
  ]) {
    const s = one(line);
    assert.deepEqual([s.size, s.camera, s.sec], ["close", "push", 4]);
  }
});

test("a line without settings is a wide shot of three seconds", () => {
  const s = one("A boat on the sea");
  assert.deepEqual([s.size, s.camera, s.sec, s.place], ["wide", "still", 3, "sea"]);
});

test("a colon in the text is not a setting", () => {
  assert.equal(one("She says: a boat").text, "She says: a boat");
});

test("an unknown setting is skipped and named", () => {
  const s = one("wide, spin round: a boat");
  assert.equal(s.size, "wide");
  assert.match(s.notes[0], /spin round/);
});

test("clothes and colours", () => {
  const s = one("medium: an old woman in a red coat and a blue hat with a green book, kitchen, night");
  const [w] = s.cast;
  assert.deepEqual(
    [w.id, w.age, w.wear, w.holds.id, w.holds.colour],
    ["woman", "old", { coat: "red", hat: "blue" }, "book", "green"],
  );
  assert.deepEqual([s.place, s.time], ["room", "night"]);
});

test("the same person keeps the same clothes, somebody new does not", () => {
  const f = parse("a man in a red coat\nthe man walks\nhe runs\na man sits");
  assert.deepEqual(
    f.shots.map((s) => s.cast[0].wear),
    [{ coat: "red" }, { coat: "red" }, { coat: "red" }, {}],
  );
});

test("time and place stay until the text changes them", () => {
  const f = parse("a man, street, night, rain\nthe man runs\nthe man, morning\na boat");
  assert.deepEqual(
    f.shots.map((s) => [s.place, s.time, s.weather]),
    [
      ["street", "night", "rain"],
      ["street", "night", "rain"],
      ["street", "dawn", "clear"],
      ["sea", "dawn", "clear"],
    ],
  );
});

test("numbers, plurals and names of two words", () => {
  assert.equal(one("three boats").cast[0].count, 3);
  assert.equal(one("boats").cast[0].count, 3);
  assert.deepEqual(names(one("a palm tree and a cup of coffee")), ["palm", "cup"]);
});

test("both people walk", () => {
  assert.deepEqual(
    one("a man and a girl walk").cast.map((x) => x.verb),
    ["walk", "walk"],
  );
});

test("something without a drawing is named, and shown on a card", () => {
  const f = parse("a big violin");
  assert.deepEqual(f.shots[0].missing, ["violin"]);
  assert.match(film(f), />violin</);
});

test("what is said belongs to the shot before it", () => {
  const f = parse('a boat\n"One."\n> Two.\n// a note\na car');
  assert.deepEqual(
    f.shots.map((s) => s.say),
    ["One. Two.", ""],
  );
});

test("title, shape and an empty text", () => {
  const f = parse("# Hello\nshape: 9:16\na boat");
  assert.deepEqual([f.title, f.shape], ["Hello", "9:16"]);
  sound(storydown(""));
  sound(storydown("# Only a title", { sheet: true }));
});

test("text from outside cannot become part of the picture's code", () => {
  const svg =
    storydown('# <script>alert(1)</script>\na <img onerror="x"> violin\n"<b>&"') +
    storydown('a <b onclick="x">boat</b>', { sheet: true });
  assert.doesNotMatch(svg, /<script|<img|<b[ >]/);
  sound(svg);
});

test("every thing in every light, every place and every shape can be drawn", () => {
  const en = LANGUAGES.en;
  for (const id of Object.keys(THINGS)) {
    for (const time of ["day", "night"]) {
      sound(
        storydown(
          `wide: a ${en.thing[id][0]}, ${time}\nclose: a red ${en.thing[id][0]}\na man goes with a ${en.thing[id][0]}`,
        ),
      );
    }
  }
  for (const place of Object.keys(PLACES)) {
    for (const extra of ["day", "dawn, fog", "sunset, rain", "night, snow"]) {
      sound(storydown(`follow: a woman walks, ${en.place[place][0]}, ${extra}`));
    }
  }
  for (const shape of Object.keys(SHAPES)) {
    sound(
      storydown(`shape: ${shape}\ntilt up: a boy\nhandheld, close: a girl\npull back: a moon`, {
        sheet: true,
      }),
    );
  }
});

test("every pose, camera move and size can be drawn", () => {
  const en = LANGUAGES.en;
  for (const verb of Object.values(en.verb)) {
    for (const camera of Object.values(en.camera)) {
      sound(
        storydown(
          Object.values(en.size)
            .map((s) => `${s[0]}, ${camera[0]}, fade: an old man ${verb[0]}`)
            .join("\n"),
        ),
      );
    }
  }
});

test("a still picture has no moving parts and a moving one has", () => {
  const f = parse("a man walks\na boat");
  assert.doesNotMatch(film(f, { moment: 1 }), /@keyframes/);
  assert.match(film(f), /@keyframes/);
});

test("the same text always gives the same picture", () => {
  const text = readFileSync(new URL("../examples/lighthouse.txt", import.meta.url), "utf8");
  assert.equal(storydown(text), storydown(text));
});

test("every language names everything that can be drawn", () => {
  const en = LANGUAGES.en;
  for (const [key, lang] of Object.entries(LANGUAGES)) {
    for (const group of [
      "size",
      "camera",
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
    ]) {
      assert.deepEqual(Object.keys(lang[group]).sort(), Object.keys(en[group]).sort(), `${key}: ${group}`);
    }
    assert.deepEqual(Object.keys(lang.thing).sort(), Object.keys(THINGS).sort(), key);
  }
});

test("Indonesian: the colour comes after the thing, and a word said twice is one word", () => {
  const f = parse(`seorang pria tua berjaket kuning berjalan ke pantai membawa lentera, malam
pria tua itu mengendarai mobil merah
tiga anak-anak di dekat sebuah rumah
seekor kucing di kursi biru`);
  assert.equal(f.language, "id");
  const [man] = f.shots[0].cast;
  assert.deepEqual(
    [man.id, man.age, man.wear, man.verb, man.holds.id],
    ["man", "old", { coat: "yellow" }, "walk", "lantern"],
  );
  assert.deepEqual([f.shots[0].place, f.shots[0].time], ["sea", "night"]);
  assert.deepEqual(
    f.shots[1].cast.map((x) => [x.id, x.colour ?? x.wear.coat]),
    [
      ["man", "yellow"],
      ["car", "red"],
    ],
  );
  assert.deepEqual(
    f.shots[2].cast.map((x) => [x.id, x.count]),
    [
      ["boy", 3],
      ["house", 1],
    ],
  );
  assert.deepEqual(
    f.shots[3].cast.map((x) => [x.id, x.colour, x.prep]),
    [
      ["cat", undefined, undefined],
      ["chair", "blue", "in"],
    ],
  );
});

test("the language can be chosen", () => {
  assert.equal(parse("language: id\nwide: studio").language, "id");
  assert.equal(parse("a boat on the sea").language, "en");
});

test("the examples are understood completely", () => {
  const folder = new URL("../examples/", import.meta.url);
  for (const file of readdirSync(folder).filter((f) => f.endsWith(".txt"))) {
    const f = parse(readFileSync(new URL(file, folder), "utf8"));
    assert.ok(f.shots.length > 2, file);
    assert.deepEqual(
      f.shots.flatMap((s) => s.notes),
      [],
      file,
    );
    sound(film(f));
    sound(sheet(f));
  }
});

test("the command prints a picture and explains a mistake", () => {
  const bin = new URL("../bin/storydown.js", import.meta.url).pathname;
  assert.match(execFileSync("node", [bin, "-"], { input: "a boat", stdio: "pipe" }).toString(), /^<svg/);
  assert.throws(() => execFileSync("node", [bin, "-"], { input: "# Nothing", stdio: "pipe" }), /no shot/);
});
