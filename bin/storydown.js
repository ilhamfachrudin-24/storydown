#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { basename, extname } from "node:path";
import { film, parse, sheet } from "../src/index.js";

const HELP = `Storydown: a few plain lines become a moving storyboard.

  storydown film.txt                 writes film.svg, which moves
  storydown film.txt --sheet         writes film-sheet.svg, one page with every shot
  storydown film.txt --moment 2.5    writes one still picture, 2.5 seconds into the film
  storydown film.txt -o other.svg    chooses the name of the file
  cat film.txt | storydown -         reads from another program and prints the SVG`;

const args = process.argv.slice(2);
const take = (...names) => {
  const i = args.findIndex((a) => names.includes(a));
  return i < 0 ? undefined : args.splice(i, 2)[1];
};
const flag = (name) => args.includes(name) && Boolean(args.splice(args.indexOf(name), 1));
const out = take("-o", "--out");
const moment = take("--moment");
const page = flag("--sheet");
const [file] = args;

if (!file || flag("--help") || flag("-h")) {
  console.log(HELP);
  process.exit(file ? 0 : 1);
}
let text;
try {
  text = readFileSync(file === "-" ? 0 : file, "utf8");
} catch {
  console.error(`Cannot read ${file}`);
  process.exit(1);
}
const it = parse(text);
if (!it.shots.length) {
  console.error("There is no shot in this text. Write a line such as: wide, 3s: a boat on the sea");
  process.exit(1);
}
it.shots.forEach((s) => s.notes.forEach((n) => console.error(`Line ${s.line + 1}: ${n}`)));
const svg = page ? sheet(it) : film(it, { moment: moment === undefined ? null : Number(moment) });
if (file === "-" && !out) {
  process.stdout.write(svg);
} else {
  const name = out ?? `${basename(file, extname(file))}${page ? "-sheet" : ""}.svg`;
  writeFileSync(name, svg);
  console.error(`${name}: ${it.shots.length} shots, ${it.sec} seconds`);
}
