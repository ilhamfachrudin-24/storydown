import indoor from "./indoor.js";
import moving from "./moving.js";
import outdoor from "./outdoor.js";

export const THINGS = { ...indoor, ...outdoor, ...moving };
