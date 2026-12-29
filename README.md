# Storydown

Write a few plain lines, get a moving storyboard.

![Four shots: a lantern on a table, an old man who walks along the sea, the same man in a yellow coat, and a lighthouse](docs/film.svg)

This picture was made from this text, and nothing else:

```text
# The Last Light

Shot 1, 4s, close, push in: a lantern on a table, night
"He never let it go out."
Shot 2, 4s, wide, still: an old man walks to the sea with a lantern
Shot 3, 3s, medium: the old man in a yellow coat looks at the moon
"Forty years. One light."
Shot 4, 4s, wide, pan right: a lighthouse near a boat
```

**[Try it in your browser](https://storydown.pages.dev)**. No account, no AI and no costs. Your text stays on your computer.

## Why

A film is cheap to change while it is still text. Storydown shows the timing, the framing and the camera moves before anybody draws, films or pays an AI video tool for a try. To change a shot, change a word.

## How to write

One line is one shot. Before the colon come the settings, in any order. After it comes what we see.

| Part       | What you can write                                                                                     | Without it |
| ---------- | ------------------------------------------------------------------------------------------------------ | ---------- |
| Length     | `3s`, `2.5s`                                                                                           | 3 seconds  |
| How close  | `wide`, `medium`, `close`                                                                              | wide       |
| Camera     | `still`, `push in`, `pull back`, `pan left`, `pan right`, `tilt up`, `tilt down`, `follow`, `handheld` | still      |
| Transition | `fade`                                                                                                 | a cut      |

- A line in quotes, or after `>`, is what is said. It shows as a subtitle.
- `# A title` gives the film a name, `shape: 9:16` makes it vertical. `16:9`, `1:1` and `4:5` work too.
- A line that starts with `//` is a note for yourself.

**It remembers.** Time, weather and place stay until you change them. “The man” still wears the coat from before, and “a man” is somebody new.

**It says what it can't draw.** A word without a drawing becomes a card with its name, and you get a note. The [page](https://storydown.pages.dev) lists every word it knows.

## Use it

On the page you can save a video, a moving SVG, or a sheet with all shots.

In a terminal, with Node 20 or newer:

```sh
npx github:ilhamfachrudin-24/storydown film.txt            # film.svg, which moves
npx github:ilhamfachrudin-24/storydown film.txt --sheet    # one page with every shot
npx github:ilhamfachrudin-24/storydown film.txt --moment 2 # one still picture
```

In a web page:

```html
<pre class="storydown">
wide, 4s: a boat on the sea, sunset
</pre>
<script type="module" src="https://cdn.jsdelivr.net/gh/ilhamfachrudin-24/storydown/src/auto.js"></script>
```

In code:

```js
import { storydown, parse } from "storydown";

storydown("wide, 4s: a boat on the sea"); // an SVG that moves by itself
storydown(text, { sheet: true }); // one page with every shot
storydown(text, { moment: 2.5 }); // one still picture
parse(text).shots; // what it understood
```

![A sheet with four shots and the arrows of the camera](docs/sheet.svg)

## How it works

| File                                            | What it does                                                             |
| ----------------------------------------------- | ------------------------------------------------------------------------ |
| `src/parse.js`                                  | Reads the text and remembers clothes, places and light                   |
| `src/lang/en.js`                                | Every word it knows                                                      |
| `src/draw.js`                                   | Decides who stands where, places the camera and puts the layers together |
| `src/person.js`, `src/places.js`, `src/things/` | The drawings                                                             |
| `src/colour.js`                                 | The light of day, dawn, dusk and night                                   |
| `src/motion.js`                                 | Movement. A still picture is exactly one frame of the moving one         |

The result is one SVG with CSS animations inside. It has no script and loads nothing, so it also moves in a README like this one. There are no dependencies and there is no build.

## Limits

- It matches words, it doesn't understand sentences. “A man who is not wearing a hat” gets a hat.
- It reads English and Indonesian. The language is found by itself.
- Everybody faces right, and there is one style of drawing.
- Two or three people or things in a shot work best.

## Help

Add a thing, a language or an example: [CONTRIBUTING.md](CONTRIBUTING.md) shows how. A script that comes out wrong is useful too, so please open an issue with the text.

---

By [Ilham Fachrudin](https://ilhamfachrudin.pages.dev), built with AI coding tools. [MIT license](LICENSE). The font on the page is [Courier Prime](https://quoteunquoteapps.com/courierprime/) ([OFL](site/fonts/LICENSE)).
