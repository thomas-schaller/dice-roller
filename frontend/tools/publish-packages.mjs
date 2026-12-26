import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const registry = 'https://npm.pkg.github.com';
const release = JSON.parse(readFileSync('release.json', 'utf8'));
const names = [
  'dice-contracts',
  'dice-application',
  'dice-animation',
  'dice-angular',
  'dice-ui',
  'dice-adapter-http',
  'dice-adapter-capacitor',
];
const temp = mkdtempSync(join(tmpdir(), 'dice-publish-'));
const dryRun = process.argv.includes('--dry-run');
const npm = (args, options = {}) => execFileSync('npm', args, { encoding: 'utf8', ...options });

try {
  assert.deepEqual(Object.keys(release).sort(), [...names].sort());
  const packages = names.map((name, index) => {
    const scope = '@thomas-schaller/' + name;
    const source = JSON.parse(readFileSync('projects/' + name + '/package.json', 'utf8'));
    assert.equal(source.private, undefined);
    assert.equal(source.version, release[name]);
    execFileSync('pnpm', ['--filter', scope, 'pack', '--pack-destination', temp], {
      stdio: 'inherit',
    });
    const archive = join(temp, 'thomas-schaller-' + name + '-' + release[name] + '.tgz');
    const manifest = JSON.parse(
      execFileSync('tar', ['-xOf', archive, 'package/package.json'], {
        encoding: 'utf8',
      }),
    );
    assert.equal(manifest.name, scope);
    assert.equal(manifest.version, release[name]);
    assert.equal(manifest.publishConfig.registry, registry);
    assert.equal(manifest.repository.url, 'git+https://github.com/thomas-schaller/dice-roller.git');
    assert(!JSON.stringify(manifest).includes('workspace:'));
    for (const [dependency, version] of Object.entries(manifest.dependencies ?? {})) {
      if (!dependency.startsWith('@thomas-schaller/')) continue;
      const internal = dependency.split('/')[1];
      assert(names.indexOf(internal) >= 0 && names.indexOf(internal) < index);
      assert.equal(version, release[internal]);
    }
    const files = execFileSync('tar', ['-tzf', archive], {
      encoding: 'utf8',
    }).split('\n');
    for (const field of ['types', 'default']) {
      assert(files.includes('package/' + manifest.exports['.'][field].replace(/^\.\//, '')));
    }
    const integrity =
      'sha512-' + createHash('sha512').update(readFileSync(archive)).digest('base64');
    return { spec: scope + '@' + release[name], archive, integrity };
  });

  if (!dryRun) {
    for (const pkg of packages) {
      const args = ['view', pkg.spec, 'dist.integrity', '--json', '--registry', registry];
      const lookup = spawnSync('npm', args, { encoding: 'utf8' });
      if (lookup.error) throw lookup.error;
      if (lookup.status === 0) {
        assert.equal(JSON.parse(lookup.stdout), pkg.integrity, 'Version déjà publiée différente');
      } else {
        if (!/\bE404\b/.test(lookup.stdout + lookup.stderr)) {
          throw new Error('Échec de consultation du registre : ' + pkg.spec + ' ' + lookup.stderr);
        }
        npm(['publish', pkg.archive, '--registry', registry], {
          stdio: 'inherit',
        });
      }
      assert.equal(JSON.parse(npm(args)), pkg.integrity);
      console.log('Verified on GitHub Packages: ' + pkg.spec + ' ' + pkg.integrity);
      const metadata = JSON.parse(
        npm(['view', pkg.spec, 'dist', '--json', '--registry', registry]),
      );
      console.log(
        'DICE_PACKAGE_METADATA ' +
          JSON.stringify({
            spec: pkg.spec,
            tarball: metadata.tarball,
            integrity: metadata.integrity,
          }),
      );
    }
  } else {
    console.log('Archives validées : ' + packages.length);
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
