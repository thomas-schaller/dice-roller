const matrix = {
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
module.exports = {
  forbidden: [
    { name: 'no-cycles', severity: 'error', from: {}, to: { circular: true } },
    { name: 'no-unresolved', severity: 'error', from: {}, to: { couldNotResolve: true } },
    ...Object.entries(matrix).map(([name, allowed]) => ({
      name: `dependencies-${name}`,
      severity: 'error',
      from: { path: `^projects/${name}/src/` },
      to: { path: `^projects/(?!(?:${[name, ...allowed].join('|')})/)` },
    })),
  ],
  options: {
    enhancedResolveOptions: {
      conditionNames: ['types', 'import', 'default'],
      exportsFields: ['exports'],
      mainFields: ['types', 'module', 'main'],
    },
    doNotFollow: { path: 'node_modules|/dist/' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.eslint.json' },
    exclude: { path: String.raw`\.(spec|test)\.ts$` },
  },
};
