import { dirname, resolve } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';

export const matrix = {
  'dice-contracts': [],
  'dice-application': ['dice-contracts'],
  'dice-animation': ['dice-contracts'],
  'dice-angular': ['dice-contracts', 'dice-application'],
  'dice-ui': ['dice-contracts', 'dice-application', 'dice-angular'],
  'dice-adapter-http': ['dice-contracts', 'dice-angular'],
  'dice-adapter-capacitor': ['dice-contracts', 'dice-angular'],
  'dice-app': [
    'dice-contracts',
    'dice-application',
    'dice-animation',
    'dice-angular',
    'dice-ui',
    'dice-adapter-http',
    'dice-adapter-capacitor',
  ],
  'dice-android': [
    'dice-contracts',
    'dice-application',
    'dice-animation',
    'dice-angular',
    'dice-ui',
    'dice-adapter-http',
    'dice-adapter-capacitor',
  ],
};
const project = (path) => path.replaceAll('\\', '/').match(/\/projects\/([^/]+)\//)?.[1];
export const boundary = {
  meta: { type: 'problem', schema: [], messages: { forbidden: '{{reason}}' } },
  create(context) {
    const from = project(context.filename);
    if (!from || !matrix[from]) return {};
    function check(node, value) {
      if (typeof value !== 'string') return;
      const report = (reason) => context.report({ node, messageId: 'forbidden', data: { reason } });
      const pure = ['dice-contracts', 'dice-application', 'dice-animation'].includes(from);
      if (pure && /^(?:@angular\/|@capacitor\/|three(?:\/|$))/.test(value)) {
        report('Le package TypeScript pur ne peut pas importer ce framework.');
        return;
      }
      if (value.startsWith('.')) {
        const to = project(resolve(dirname(context.filename), value));
        if (to !== from)
          report('Les imports relatifs entre packages ou hors package sont interdits.');
        return;
      }
      const match = value.match(/^@thomas-schaller\/([^/]+)(?:\/(.*))?$/);
      if (!match) return;
      const [, to, subpath] = match;
      if (to !== from && !matrix[from].includes(to))
        report(`Dépendance interdite : ${from} → ${to}.`);
      else if (to !== from) {
        const manifest = resolve(context.filename.split('/src/')[0], 'package.json');
        if (existsSync(manifest)) {
          const metadata = JSON.parse(readFileSync(manifest, 'utf8'));
          const declared = {
            ...metadata.dependencies,
            ...metadata.peerDependencies,
            ...metadata.devDependencies,
          };
          if (!Object.hasOwn(declared, `@thomas-schaller/${to}`))
            report('Déclarer la dépendance dans le manifeste du package consommateur.');
        }
      }
      if (subpath && !(subpath === 'testing' && /\.(spec|test)\.ts$/.test(context.filename))) {
        report('Utiliser uniquement les points d’entrée publics ; /testing est réservé aux tests.');
      }
    }
    return {
      ImportDeclaration: (node) => check(node, node.source.value),
      ExportNamedDeclaration: (node) => {
        if (node.source) check(node, node.source.value);
      },
      ExportAllDeclaration: (node) => check(node, node.source.value),
      ImportExpression: (node) => check(node, node.source.value),
      TSImportType: (node) =>
        check(
          node,
          (node.argument ?? node.parameter)?.literal?.value ??
            (node.argument ?? node.parameter)?.value,
        ),
    };
  },
};
