import { film, sheet } from "./draw.js";
import { parse } from "./parse.js";

export { parse } from "./parse.js";
export { film, sheet } from "./draw.js";

// The short way: text in, SVG out. { sheet: true } gives one page with every shot, { moment: 2.5 } one still picture.
export const storydown = (text, options = {}) => (options.sheet ? sheet : film)(parse(text), options);
export default storydown;
