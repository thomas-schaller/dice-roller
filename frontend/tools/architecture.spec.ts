import { RuleTester } from 'eslint';
import ts from 'typescript-eslint';
import { describe, it } from 'vitest';
// Configuration de test du plugin ESLint local (fichier JS volontairement partagé).
import { boundary } from './architecture-rule.mjs';

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;
const tester = new RuleTester({ languageOptions: { parser: ts.parser } });
const file = (name: string, suffix = 'probe.ts') =>
  `${process.cwd()}/projects/${name}/src/${suffix}`;
tester.run('frontières des packages', boundary, {
  valid: [
    {
      filename: file('dice-application'),
      code: "import type { Model } from '@thomas-schaller/dice-contracts';",
    },
    { filename: file('dice-ui'), code: "import { Component } from '@angular/core';" },
    {
      filename: file('dice-application', 'probe.spec.ts'),
      code: "import {} from '@thomas-schaller/dice-application/testing';",
    },
  ],
  invalid: [
    {
      filename: file('dice-app'),
      code: "import {} from '@thomas-schaller/dice-contracts';",
      errors: 1,
    },
    { filename: file('dice-contracts'), code: "import {} from '@angular/core';", errors: 1 },
    {
      filename: file('dice-animation'),
      code: "import {} from '@thomas-schaller/dice-angular';",
      errors: 1,
    },
    {
      filename: file('dice-ui'),
      code: "import {} from '@thomas-schaller/dice-adapter-http';",
      errors: 1,
    },
    {
      filename: file('dice-app'),
      code: "import {} from '@thomas-schaller/dice-android';",
      errors: 1,
    },
    {
      filename: file('dice-ui'),
      code: "import {} from '@thomas-schaller/dice-contracts/src/internal';",
      errors: 1,
    },
    {
      filename: file('dice-ui'),
      code: "import {} from '../../dice-contracts/src/public-api';",
      errors: 1,
    },
    {
      filename: file('dice-ui'),
      code: "import {} from '@thomas-schaller/dice-ui/testing';",
      errors: 1,
    },
    { filename: file('dice-contracts'), code: "export * from '@capacitor/core';", errors: 1 },
  ],
});
