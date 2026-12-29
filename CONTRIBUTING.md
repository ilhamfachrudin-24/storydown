# Help Storydown

You need Node 20 or newer. There is nothing to install.

```sh
npm start      # the page, http://localhost:8000 (needs Python 3)
npm test
npm run tidy   # the same code style everywhere
```

## Add a thing

A thing is one entry in `src/things/` and one line with its words.

1. Draw it in `indoor.js`, `outdoor.js` or `moving.js`. It stands on `0,0`, and up is negative. A grown-up is 100 high, so a cup is about 9.

   ```js
   vase: {
     w: 14, // how wide it is
     h: 24, // how high it is
     home: ["room"], // where it belongs when the text names no place
     draw: ({ paint }) => {
       const c = paint("blue"); // its usual colour, already in the light of the shot
       return `<path d="M-5 0l-2-14 4-6v-4h6v4l4 6-2 14z" fill="${c.base}"/>`;
     },
   },
   ```

2. Add the words to `thing` in **every** file in `src/lang/`: `vase: ["vase"]`.
3. Run `npm test`. It draws your thing in every light, and tells you when a language misses it.

Use `paint(colour)` for the part that “a red vase” should colour, and `tone(colour)` for the rest. Both follow the time of day.

| Also possible | What it does                                    |
| ------------- | ----------------------------------------------- |
| `held: true`  | Somebody can hold it: “a man with a vase”       |
| `top: 38`     | Things can stand on it, at this height          |
| `seat: 25`    | Somebody can sit on it                          |
| `ride: true`  | It carries somebody: “a man in a boat”          |
| `big: true`   | It stands behind the people                     |
| `glows`       | It gives light in the dark: `{ y: -10, r: 90 }` |
| `move.loop`   | A part moves. See the cat's tail in `moving.js` |

## Add a language

Copy `src/lang/en.js`, for example to `es.js`. Keep the names on the left and translate the words on the right. Then add it to `LANGUAGES` in `src/parse.js`. The language of a text is found by itself, and `language: es` in the text sets it.

## Report a script that comes out wrong

Open an issue with the text, and say what you expected to see.

## Good to know

- Draw it yourself. Please don't trace a logo, a character or somebody else's picture.
- Keep it without dependencies, and keep the picture free of scripts.
- One pull request for one thing is the easiest to read.
