import { beforeEach, describe, expect, test, vi } from 'vitest'
import { ContentFolder } from '@/config/content-config'
import { getList, getListMetadata } from '@/core/dispatcher'

const mocks = vi.hoisted(() => ({
  getMetaCache: vi.fn<typeof import('@/cache/meta-cache').getMetaCache>(),
}))
vi.mock('@/cache/meta-cache', () => ({ getMetaCache: mocks.getMetaCache }))
vi.mock('@/core/io', () => ({ getContent: async () => null }))
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_HTTP_ERROR_FALLBACK;404')
  },
}))
vi.mock('next-intl/server', () => ({
  getTranslations: async () => (key: string) => key,
}))

beforeEach(() => {
  vi.clearAllMocks()
  mocks.getMetaCache.mockResolvedValue(
    Array.from({ length: 11 }, (_, index) => ({
      slug: `post-${index}`,
      metadata: {
        title: `Post ${index}`,
        date: '',
        timestamp: index,
        keywords: '',
        desc: '',
        cover: '',
        categories: index === 0 ? ['design'] : ['tech'],
      },
    })),
  )
})

describe('list indexing boundaries', () => {
  test('reads only the archive cache and keeps archive pagination URLs', async () => {
    const params = { locale: 'zh' as const, args: ['archive', '2'] }
    const result = await getList(ContentFolder.Article, params)
    expect(result).toMatchObject({ archived: true, page: 2, lastPage: 2 })
    expect(result.items).toHaveLength(1)
    expect(mocks.getMetaCache).toHaveBeenCalledWith('archive', 'zh')
    expect(mocks.getMetaCache).not.toHaveBeenCalledWith('article', 'zh')
    const metadata = await getListMetadata(ContentFolder.Article, params)
    expect(metadata.title).toBe('archiveTitle - pageNumber')
    expect(metadata.alternates?.canonical).toBe(
      'https://chengpeiquan.com/articles/archive/2',
    )
    await expect(
      getList(ContentFolder.Article, { locale: 'zh', args: ['archive', '3'] }),
    ).rejects.toThrow('404')
    await expect(
      getList(ContentFolder.Cookbook, { locale: 'zh', args: ['archive', '1'] }),
    ).rejects.toThrow('404')
  })

  test('allows an empty translated archive on page one', async () => {
    mocks.getMetaCache.mockResolvedValue([])
    await expect(
      getList(ContentFolder.Article, { locale: 'en', args: ['archive', '1'] }),
    ).resolves.toMatchObject({ archived: true, isEmpty: true })
    await expect(
      getList(ContentFolder.Article, { locale: 'en', args: ['archive', '2'] }),
    ).rejects.toThrow('404')
  })
  test.each([
    [],
    ['0'],
    ['-1'],
    ['1.5'],
    ['NaN'],
    ['Infinity'],
    ['1e2'],
    ['01'],
    ['9007199254740992'],
    ['2284'],
    ['tech', '2'],
    ['unknown', '1'],
    ['beginner', '1'],
    ['toString', '1'],
    ['tech', '1', 'extra'],
  ])(
    'rejects invalid route %j in both content and metadata',
    async (...args) => {
      const params = { locale: 'zh' as const, args }
      await expect(getList(ContentFolder.Article, params)).rejects.toThrow(
        '404',
      )
      await expect(
        getListMetadata(ContentFolder.Article, params),
      ).rejects.toThrow('404')
    },
  )

  test('keeps the last real page and its own canonical', async () => {
    const params = { locale: 'zh' as const, args: ['2'] }
    const result = await getList(ContentFolder.Article, params)
    expect(result.items).toHaveLength(1)
    expect(result.lastPage).toBe(2)
    const metadata = await getListMetadata(ContentFolder.Article, params)
    expect(metadata.alternates?.canonical).toBe(
      'https://chengpeiquan.com/articles/2',
    )
    expect(metadata.openGraph?.url).toBe(metadata.alternates?.canonical)
  })

  test('includes the language and category in the canonical', async () => {
    const metadata = await getListMetadata(ContentFolder.Article, {
      locale: 'en',
      args: ['tech', '1'],
    })
    expect(metadata.alternates?.canonical).toBe(
      'https://chengpeiquan.com/en/articles/tech/1',
    )
  })

  test('allows an empty first page but rejects subsequent cookbook pages', async () => {
    mocks.getMetaCache.mockResolvedValue([])
    await expect(
      getList(ContentFolder.Cookbook, { locale: 'en', args: ['1'] }),
    ).resolves.toMatchObject({ isEmpty: true })
    await expect(
      getList(ContentFolder.Cookbook, { locale: 'en', args: ['2'] }),
    ).rejects.toThrow('404')
  })
})
