import { readdir, rm } from 'node:fs/promises';

const projects = new URL('../projects/', import.meta.url);
for (const project of await readdir(projects, { withFileTypes: true })) {
  if (project.isDirectory()) {
    await rm(new URL(`${project.name}/dist/`, projects), { recursive: true, force: true });
  }
}
