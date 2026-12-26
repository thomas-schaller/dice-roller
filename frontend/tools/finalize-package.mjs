import { copyFile, readFile, writeFile } from "node:fs/promises";

const source = JSON.parse(await readFile("package.json", "utf8"));
let built;
if (typeof source.exports["."] === "object") {
  built = {
    name: source.name,
    version: source.version,
    type: "module",
    sideEffects: false,
    exports: {
      ".": { types: "./public-api.d.ts", default: "./public-api.js" },
    },
    dependencies: source.dependencies,
  };
} else {
  built = JSON.parse(await readFile("dist/package.json", "utf8"));
}
built.repository = {
  type: "git",
  url: "git+https://github.com/thomas-schaller/dice-roller.git",
  directory: "frontend/projects/" + source.name.split("/")[1],
};
built.publishConfig = { registry: "https://npm.pkg.github.com" };
delete built.scripts;
await writeFile("dist/package.json", JSON.stringify(built, null, 2) + "\n");
await copyFile("README.md", "dist/README.md");
