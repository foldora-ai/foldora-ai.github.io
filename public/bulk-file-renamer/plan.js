import { uniquePath, validName } from "./zip.js";

export const samples = ["IMG_10.jpg", "IMG_2.jpg", "IMG_1.jpg"].map(name => ({ name }));

export function plan(files, options) {
  const used = new Set();
  const start = Number(options.start ?? 1);
  if (options.mode !== "keep" && !/^\d{1,6}$/.test(options.start)) throw Error("Choose a starting number between 0 and 999999.");
  const sorted = [...files].sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
  return sorted.map((file, index) => {
    const dot = file.name.lastIndexOf(".");
    const stem = dot > 0 ? file.name.slice(0, dot) : file.name;
    const extension = file.name.slice(stem.length);
    const number = String(start + index).padStart(3, "0");
    let base = options.mode === "sequence" ? number : stem;
    if (options.mode === "append") base += "-" + number;
    if (options.mode !== "sequence" && options.find) base = base.replaceAll(options.find, () => options.replace);
    const name = options.prefix + base + options.suffix + extension;
    if (!base || !validName(name)) throw Error("Check the names. Use shorter, Windows-compatible names without slashes or reserved characters.");
    const path = uniquePath("", name, used);
    if (!validName(path)) throw Error("Shorten your filenames to allow a copy number.");
    return { file, path, detail: name === path ? "" : "Name collision" };
  });
}
