import preset from '@bassist/lint/oxfmt' with { type: 'json' }
import { defineConfig } from 'oxfmt'

export default defineConfig({
  ...preset,
  trailingComma: 'all',
  ignorePatterns: ['**/*.md', '**/public/pagefind/**'],
})
