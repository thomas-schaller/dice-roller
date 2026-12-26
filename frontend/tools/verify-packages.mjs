import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  readFile,
  realpath,
  writeFile,
} from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const libraries = [
  "dice-contracts",
  "dice-application",
  "dice-animation",
  "dice-angular",
  "dice-ui",
  "dice-adapter-http",
  "dice-adapter-capacitor",
];
const pure = new Set(libraries.slice(0, 3));
const parent = resolve(process.argv[2] ?? tmpdir());
assert(
  parent !== resolve(root) && !parent.startsWith(resolve(root) + sep),
  "Le consommateur doit être hors du workspace.",
);
await mkdir(parent, { recursive: true });
const scratch = await mkdtemp(join(parent, "dice-packaging-"));
const archives = join(scratch, "archives");
const consumer = join(scratch, "consumer");
await mkdir(archives);
await mkdir(consumer);
const command = (args, cwd = root) =>
  execFileSync("pnpm", args, {
    cwd,
    stdio: "inherit",
    env: {
      ...process.env,
      NG_BUILD_MAX_WORKERS: process.env.NG_BUILD_MAX_WORKERS ?? "1",
    },
  });
const json = async (path) => JSON.parse(await readFile(path, "utf8"));
const save = async (path, value) =>
  writeFile(path, JSON.stringify(value, null, 2) + "\n");
const inputs = {};
const release = await json(join(root, "release.json"));
const config = await json(join(root, "angular.json"));
assert.equal(config.projects["dice-app"].projectType, "application");
assert.equal(config.projects["dice-android"].projectType, "application");

for (const name of libraries) {
  const project = join(root, "projects", name);
  const source = await json(join(project, "package.json"));
  const built = await json(join(project, "dist/package.json"));
  assert.equal(source.version, release[name]);
  assert.equal(built.name, source.name);
  assert.equal(built.version, source.version);
  if (pure.has(name)) {
    for (const section of ["dependencies", "peerDependencies"]) {
      assert(
        !Object.keys(source[section] ?? {}).some((key) =>
          key.startsWith("@angular/"),
        ),
      );
    }
  }
  const require = createRequire(join(project, "package.json"));
  for (const name of Object.keys(source.dependencies ?? {}).filter((key) =>
    key.startsWith("@thomas-schaller/"),
  )) {
    const path = await realpath(require.resolve(name));
    assert(
      path.includes("/dist/") && !path.includes("/src/"),
      `Import local non compilé : ${path}`,
    );
  }
  command(["--filter", source.name, "pack", "--pack-destination", archives]);
  const archive = join(
    archives,
    `thomas-schaller-${name}-${source.version}.tgz`,
  );
  const packed = JSON.parse(
    execFileSync("tar", ["-xOf", archive, "package/package.json"], {
      encoding: "utf8",
    }),
  );
  const files = execFileSync("tar", ["-tzf", archive], { encoding: "utf8" })
    .trim()
    .split("\n");
  assert(
    !JSON.stringify(packed).includes("workspace:"),
    `Référence workspace non convertie : ${name}`,
  );
  assert(
    !files.some((file) => file.endsWith(".ts") && !file.endsWith(".d.ts")),
    `Sources TS livrées : ${name}`,
  );
  const entry = packed.exports["."];
  for (const field of ["types", "default"]) {
    assert.equal(typeof entry[field], "string");
    assert(
      files.includes("package/" + entry[field].replace(/^\.\//, "")),
      `Entrée absente : ${entry[field]}`,
    );
  }
  inputs[source.name] = "file:" + archive;
}

const source = await json(join(root, "package.json"));
const dependencies = { ...source.dependencies, ...inputs };
const devDependencies = Object.fromEntries(
  ["@angular/build", "@angular/cli", "@angular/compiler-cli", "typescript"].map(
    (name) => [name, source.devDependencies[name]],
  ),
);
dependencies["@capacitor/core"] = "9.2.0";
dependencies["@angular/platform-server"] = source.dependencies["@angular/core"];
await save(join(consumer, "package.json"), {
  name: "dice-packaging-consumer",
  private: true,
  type: "module",
  packageManager: source.packageManager,
  scripts: { build: "ng build consumer" },
  dependencies,
  devDependencies,
});
// Uniquement des archives locales pour les packages internes, jamais un registre
// ou un lien vers les sources du workspace. Les scripts natifs restent refusés.
await writeFile(
  join(consumer, "pnpm-workspace.yaml"),
  "packages:\n  - .\noverrides:\n" +
    Object.entries(inputs)
      .map(
        ([name, path]) =>
          `  ${JSON.stringify(name)}: ${JSON.stringify(path)}\n`,
      )
      .join("") +
    "allowBuilds:\n  '@parcel/watcher': false\n  esbuild: false\n  lmdb: false\n  msgpackr-extract: false\n",
);
await save(join(consumer, "tsconfig.json"), {
  compilerOptions: {
    strict: true,
    module: "preserve",
    target: "ES2022",
    experimentalDecorators: true,
    skipLibCheck: true,
    noUncheckedSideEffectImports: true,
  },
  angularCompilerOptions: { strictTemplates: true },
});
await save(join(consumer, "angular.json"), {
  version: 1,
  cli: { analytics: false, packageManager: "pnpm" },
  projects: {
    consumer: {
      projectType: "application",
      root: "",
      architect: {
        build: {
          builder: "@angular/build:application",
          options: {
            browser: "main.ts",
            index: "index.html",
            tsConfig: "tsconfig.json",
            outputPath: "dist",
          },
        },
      },
    },
  },
});
await writeFile(
  join(consumer, "main.ts"),
  `import { bootstrapApplication } from '@angular/platform-browser';
import { Component } from '@angular/core';
import { DiceRoller } from '@thomas-schaller/dice-ui';
import { provideHttpClient } from '@angular/common/http';
${libraries
  .filter((name) => name !== "dice-ui")
  .map(
    (name, index) =>
      `import * as Package${index} from '@thomas-schaller/${name}';`,
  )
  .join("\n")}
console.log([Package0, Package1, Package2, Package3, Package4, Package5]);
@Component({ selector: 'consumer-root', standalone: true, imports: [DiceRoller], template: '<dice-roller />' })
class Consumer {}
void bootstrapApplication(Consumer, { providers: [provideHttpClient(), Package3.provideDiceRoller(), Package4.provideHttpDiceRoller('/api/v1'), { provide: Package3.DICE_ANIMATION, useFactory: () => new Package2.NoOpDiceAnimationAdapter() }] });
`,
);
await writeFile(
  join(consumer, "index.html"),
  '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Packaging</title></head><body><consumer-root></consumer-root></body></html>',
);
await writeFile(
  join(consumer, "verify.mjs"),
  `import assert from 'node:assert/strict';
import '@angular/compiler';
for (const name of ${JSON.stringify(libraries)}) {
  await import('@thomas-schaller/' + name);
  await assert.rejects(import('@thomas-schaller/' + name + '/src/public-api.ts'), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });
}
console.log('Imports ESM et interdiction des imports profonds : OK.');
`,
);
await writeFile(
  join(consumer, "verify-ssr.mjs"),
  `import assert from 'node:assert/strict';
import '@angular/compiler';
import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { DiceFace } from '@thomas-schaller/dice-ui';

class Consumer {}
Component({
  selector: 'consumer-root',
  standalone: true,
  imports: [DiceFace],
  template: \`
    <dice-face [type]="4" [value]="3" />
    <dice-face [type]="6" [value]="4" />
    <dice-face [type]="8" [value]="5" />
    <dice-face [type]="10" [value]="0" />
    <dice-face [type]="12" [value]="7" />
    <dice-face [type]="20" [value]="19" />
    <dice-face [type]="100" [value]="42" language="en" />
    <dice-face [type]="8" [value]="9" language="en" />
    <dice-face [type]="6" [decorative]="true" />
  \`,
})(Consumer);

const html = await renderApplication(
  (context) => bootstrapApplication(Consumer, { providers: [provideServerRendering()] }, context),
  { document: '<html><head></head><body><consumer-root></consumer-root></body></html>' },
);
const faces = [...html.matchAll(/<dice-face\\b[^>]*>[\\s\\S]*?<\\/dice-face>/g)].map((match) => match[0]);
assert.equal(faces.length, 9);
for (const [index, label] of [
  'Dé à 4 faces : 3', 'Dé à 6 faces : 4', 'Dé à 8 faces : 5',
  'Dé à 10 faces : 0', 'Dé à 12 faces : 7', 'Dé à 20 faces : 19',
  'Percentile die: 42', 'Eight-sided die: invalid value',
].entries()) {
  assert(faces[index].includes('aria-label="' + label + '"'));
  assert(faces[index].includes('role="img"'));
  assert(faces[index].includes('<svg'));
}
assert.equal((faces[1].match(/<circle\\b/g) ?? []).length, 4);
assert.equal((faces[6].match(/<svg\\b/g) ?? []).length, 2);
assert(faces[7].includes('dice-face-error'));
assert(faces[7].includes('>?</text>'));
assert(faces[8].includes('aria-hidden="true"'));
assert(!faces[8].includes('aria-label='));
assert(!faces[8].includes('role="img"'));
console.log('Rendu SSR DiceFace : OK.');
`,
);
command(["install"], consumer);
command(["install", "--frozen-lockfile"], consumer);
execFileSync(process.execPath, ["verify.mjs"], {
  cwd: consumer,
  stdio: "inherit",
});
execFileSync(process.execPath, ["verify-ssr.mjs"], {
  cwd: consumer,
  stdio: "inherit",
});
command(["build"], consumer);
console.log(
  `Packaging validé pour ${libraries.length} bibliothèques. Consommateur conservé : ${consumer}`,
);
