import { KEYS, lire } from "./storage.js";

export const listerCategories = () => {
  return lire(KEYS.CATEGORIES) || [];
};