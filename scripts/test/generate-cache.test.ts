import { basename, dirname } from 'node:path'
import { beforeEach, expect, test, vi } from 'vitest'
import { ContentFolder } from '@/config/content-config'
import { getContents } from '@/core/io'
import { run } from '../generate-cache'

const mocks = vi.hoisted(() => ({
  readDirectory: vi.fn<(path: string) => string[]>(),
  stat: vi.fn<() => { isDirectory: () => boolean }>(),
  parse: vi.fn<typeof import('@/core/parser').parse>(),
  writeFile: vi.fn<(path: string, data: string) => Promise<void>>(),
}))
vi.mock('node:fs', async (original) => ({
  ...(await original<typeof import('node:fs')>()),
  readdirSync: mocks.readDirectory,
  statSync: mocks.stat,
}))
vi.mock('node:fs/promises', async (original) => ({
  ...(await original<typeof import('node:fs/promises')>()),
  writeFile: mocks.writeFile,
}))
vi.mock('@/core/parser', () => ({ parse: mocks.parse }))
vi.mock('../shared', () => ({ fse: { ensureDir: async () => {} } }))

const mockDirectory = (folder: string, entries: string[] | Error) => {
  mocks.readDirectory.mockImplementation((path) => {
    if (`${basename(dirname(path))}/${basename(path)}` !== folder) return []
    if (entries instanceof Error) throw entries
    return entries
  })
}

beforeEach(() => {
  vi.resetAllMocks()
  mocks.readDirectory.mockReturnValue([])
  mocks.stat.mockReturnValue({ isDirectory: () => true })
})

test('writes empty indices when collections are actually empty', async () => {
  await run()
  expect(mocks.writeFile).toHaveBeenCalledTimes(6)
  for (const [, data] of mocks.writeFile.mock.calls) expect(data).toBe('[]')
})

test.each(['EACCES', 'EIO', 'ENOENT'])(
  'does not overwrite any index on a source directory failure (%s)',
  async (code) => {
    mockDirectory(
      'article/zh',
      Object.assign(new Error('source unavailable'), { code }),
    )
    await expect(run()).rejects.toThrow('source unavailable')
    expect(mocks.writeFile).not.toHaveBeenCalled()
  },
)

test('allows a missing translation directory when its collection exists', async () => {
  mockDirectory(
    'cookbook/en',
    Object.assign(new Error('no translation'), { code: 'ENOENT' }),
  )
  await run()
  expect(mocks.writeFile).toHaveBeenCalledTimes(6)
})

test('rejects unreadable or malformed content before writing', async () => {
  mockDirectory('article/zh', ['broken.md'])
  mocks.parse.mockResolvedValue(null)
  await expect(run()).rejects.toThrow('Failed to read content metadata')
  expect(mocks.writeFile).not.toHaveBeenCalled()
})

test('propagates write failures to the build entry point', async () => {
  mocks.writeFile.mockRejectedValue(new Error('disk full'))
  await expect(run()).rejects.toThrow('disk full')
})

test('writes published metadata while excluding drafts', async () => {
  mockDirectory('article/zh', ['published.md', 'draft.md'])
  mocks.parse.mockImplementation(async (path: string) => ({
    slug: basename(path, '.md'),
    html: '',
    headings: [],
    jsxElement: null,
    metadata: {
      title: 'Example',
      desc: '',
      keywords: '',
      date: '',
      cover: '',
      timestamp: 1,
      isDraft: path.endsWith('draft.md'),
    },
  }))
  await run()
  const write = mocks.writeFile.mock.calls.find(([path]) =>
    path.endsWith('article-zh.json'),
  )
  expect(JSON.parse(String(write?.[1]))).toEqual([
    {
      slug: 'published',
      metadata: {
        title: 'Example',
        desc: '',
        keywords: '',
        date: '',
        cover: '',
        timestamp: 1,
        isDraft: false,
      },
    },
  ])
  expect(mocks.parse).toHaveBeenCalledWith(expect.any(String), {
    ignoreDetails: true,
  })
})

test('splits archives while retaining legacy articles and excluding drafts', async () => {
  mockDirectory('article/zh', ['legacy.md', 'archived.md', 'draft.md'])
  mocks.parse.mockImplementation(async (path: string) => ({
    slug: basename(path, '.md'),
    html: '',
    headings: [],
    jsxElement: null,
    metadata: {
      title: 'Example',
      desc: '',
      keywords: '',
      date: '',
      cover: '',
      timestamp: 1,
      maybeLegacy: true,
      archived: !path.endsWith('legacy.md'),
      isDraft: path.endsWith('draft.md'),
    },
  }))
  await run()
  const readSlugs = (name: string) => {
    const write = mocks.writeFile.mock.calls.find(([path]) =>
      path.endsWith(name),
    )
    return (JSON.parse(String(write?.[1])) as { slug: string }[]).map(
      (item) => item.slug,
    )
  }
  expect(readSlugs('article-zh.json')).toEqual(['legacy'])
  expect(readSlugs('archive-zh.json')).toEqual(['archived'])
  const options = {
    locale: 'zh' as const,
    page: 1,
    pageSize: 10,
    ignoreDetails: true,
  }
  const articles = await getContents(ContentFolder.Article, options)
  expect(articles.items.map((item) => item.slug)).toEqual(['legacy'])
  mockDirectory('cookbook/zh', ['legacy.md', 'archived.md', 'draft.md'])
  const cookbooks = await getContents(ContentFolder.Cookbook, options)
  expect(cookbooks.items.map((item) => item.slug)).toEqual([
    'legacy',
    'archived',
  ])
})
