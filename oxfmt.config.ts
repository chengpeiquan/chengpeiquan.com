import preset from '@bassist/lint/oxfmt' with { type: 'json' }
import { defineConfig } from 'oxfmt'
import tailwind from './tailwind.lint.ts'

export default defineConfig({
  ...preset,
  ...tailwind.oxfmt,
  trailingComma: 'all',
  ignorePatterns: ['**/*.md', '**/public/pagefind/**'],
})
