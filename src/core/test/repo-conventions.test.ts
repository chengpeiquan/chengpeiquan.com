import { readdir, readFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import process from 'node:process'
import { expect, test } from 'vitest'

const ROOT_DIR = process.cwd()
const KEBAB_CASE_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u
const NEXT_ROUTE_SEGMENT_RE =
  /^(?:\([^/]+\)|\[{1,2}(?:\.\.\.)?[^/]+\]{1,2}|[a-z0-9]+(?:-[a-z0-9]+)*\.[a-z0-9]+)$/u
const LEGACY_DEFAULT_EXPORT_COMPONENTS = new Set([
  'src/components/music-player/music-player.tsx',
])

const collectFiles = async (
  dir: string,
  ignoreDirs: Set<string> = new Set(),
): Promise<string[]> => {
  const entries = await readdir(dir, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = join(dir, entry.name)

      if (entry.isDirectory()) {
        if (ignoreDirs.has(entry.name)) {
          return []
        }

        return collectFiles(fullPath, ignoreDirs)
      }

      return [fullPath]
    }),
  )

  return nested.flat()
}

const collectDirectories = async (
  dir: string,
  ignoreDirs: Set<string> = new Set(),
): Promise<string[]> => {
  const entries = await readdir(dir, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map(async (entry) => {
      if (!entry.isDirectory() || ignoreDirs.has(entry.name)) {
        return []
      }

      const fullPath = join(dir, entry.name)
      const children = await collectDirectories(fullPath, ignoreDirs)
      return [fullPath, ...children]
    }),
  )

  return nested.flat()
}

const toPosixRelative = (fullPath: string) => {
  return relative(ROOT_DIR, fullPath).replaceAll('\\', '/')
}

const isInvalidDirectoryName = (dir: string) => {
  const name = dir.split(/[\\/]/u).at(-1) ?? ''
  return !KEBAB_CASE_RE.test(name) && !NEXT_ROUTE_SEGMENT_RE.test(name)
}

const findDefaultExportViolations = async (files: string[]) => {
  const violations: string[] = []

  for (const file of files) {
    const relPath = toPosixRelative(file)
    if (LEGACY_DEFAULT_EXPORT_COMPONENTS.has(relPath)) {
      continue
    }

    const source = await readFile(file, 'utf-8')
    if (/^\s*export\s+default\b/mu.test(source)) {
      violations.push(relPath)
    }
  }

  return violations
}

test('src and scripts contain only TypeScript source files (no .js/.jsx)', async () => {
  const files = [
    ...(await collectFiles(join(ROOT_DIR, 'src'), new Set(['contents']))),
    ...(await collectFiles(join(ROOT_DIR, 'scripts'))),
  ]

  const jsFiles = files
    .filter((file) => /\.(?:js|jsx)$/u.test(file))
    .map(toPosixRelative)

  expect(jsFiles).toEqual([])
})

test('directories under src use lowercase kebab-case (excluding Next.js route segments)', async () => {
  const dirs = await collectDirectories(
    join(ROOT_DIR, 'src'),
    new Set(['contents']),
  )

  const invalidDirs = dirs.filter(isInvalidDirectoryName).map(toPosixRelative)

  expect(invalidDirs).toEqual([])
})

test('non-route components under src/components favor named exports', async () => {
  const files = await collectFiles(
    join(ROOT_DIR, 'src/components'),
    new Set(['test']),
  )

  const tsFiles = files.filter((file) => /\.(?:ts|tsx)$/u.test(file))
  const defaultExportViolations = await findDefaultExportViolations(tsFiles)

  expect(defaultExportViolations).toEqual([])
})
