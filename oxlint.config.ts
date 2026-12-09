import preset from '@bassist/lint/oxlint' with { type: 'json' }
import tailwind from 'eslint-plugin-better-tailwindcss'
import { defineConfig, type OxlintConfig } from 'oxlint'
import tailwindWhitelist from './tailwind.whitelist.ts'

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')

export default defineConfig({
  extends: [preset as OxlintConfig],
  jsPlugins: ['eslint-plugin-better-tailwindcss'],
  settings: {
    'better-tailwindcss': {
      entryPoint: 'src/styles/globals.css',
      whitelist: tailwindWhitelist,
    },
  },
  env: {
    browser: true,
    node: true,
  },
  options: {
    typeAware: true,
    typeCheck: true,
  },
  plugins: [
    'typescript',
    'oxc',
    'react',
    'react-perf',
    'jsx-a11y',
    'nextjs',
    'import',
    'vitest',
  ],
  ignorePatterns: [
    '**/dist/**',
    '**/.next/**',
    '**/.build/**',
    '**/public/pagefind/**',
    '**/CHANGELOG.md',
    '**/types/**/*.d.ts',
  ],
  rules: {
    ...tailwind.configs.recommended.rules,
    'import/max-dependencies': ['warn', { max: 10, ignoreTypeImports: true }],
    'import/no-unassigned-import': ['error', { allow: ['**/*.css'] }],
    'better-tailwindcss/enforce-consistent-line-wrapping': 'off',
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: 'next/link',
            message: 'Please import from `@/navigation` instead.',
          },
          {
            name: 'next/navigation',
            importNames: [
              'redirect',
              'permanentRedirect',
              'useRouter',
              'usePathname',
            ],
            message: 'Please import from `@/navigation` instead.',
          },
          {
            name: 'react-dom',
            importNames: ['useFormState'],
            message:
              'Use `useActionState` from `react` instead of deprecated `useFormState`.',
          },
        ],
      },
    ],
    // Keep newly enabled React checks advisory during the toolchain upgrade.
    // Address the existing effects and render-time clock separately.
    'react/exhaustive-effect-dependencies': 'warn',
    'react/purity': 'warn',
    'react/set-state-in-effect': 'warn',
    'better-tailwindcss/no-unknown-classes': [
      'error',
      {
        ignore: tailwindWhitelist.map(
          (className) => `^${escapeRegExp(className)}$`,
        ),
      },
    ],
    'jsx-a11y/click-events-have-key-events': 'off',
    'jsx-a11y/media-has-caption': 'off',
    'jsx-a11y/no-static-element-interactions': 'off',
    'react/react-in-jsx-scope': 'off',
    'typescript/no-extraneous-class': 'off',
    'typescript/strict-boolean-expressions': 'off',
    'typescript/require-await': 'off',
    'typescript/no-unsafe-assignment': 'off',
    'typescript/no-unsafe-type-assertion': 'off',
    'typescript/no-unsafe-return': 'off',
    'typescript/no-unsafe-member-access': 'off',
    'typescript/no-unsafe-call': 'off',
    'typescript/prefer-readonly-parameter-types': 'off',
    'typescript/no-misused-promises': 'off',
    'typescript/strict-void-return': 'off',
    'typescript/prefer-nullish-coalescing': 'off',
  },
  overrides: [
    {
      files: ['src/app/**/*.tsx', 'src/components/**/*.tsx'],
      rules: {
        'import/max-dependencies': [
          'warn',
          { max: 15, ignoreTypeImports: true },
        ],
      },
    },
  ],
})
