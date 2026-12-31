import { shuffle } from '@bassist/utils'
import { afterEach, expect, test, vi } from 'vitest'
import { getMetaCache } from '@/cache/meta-cache'
import { ContentFolder } from '@/config/content-config'

afterEach(() => {
  vi.restoreAllMocks()
})

test('homepage shuffling does not change subsequent cookbook list order', async () => {
  const recommendations = await getMetaCache(ContentFolder.Cookbook, 'zh')
  const originalSlugs = recommendations.map((item) => item.slug)
  vi.spyOn(Math, 'random').mockReturnValue(0)

  shuffle(recommendations)
  expect(recommendations.map((item) => item.slug)).not.toEqual(originalSlugs)

  const list = await getMetaCache(ContentFolder.Cookbook, 'zh')
  expect(list.map((item) => item.slug)).toEqual(originalSlugs)
})

test('keeps archives separate and retains useful legacy content', async () => {
  const articles = await getMetaCache(ContentFolder.Article, 'zh')
  const archives = await getMetaCache('archive', 'zh')
  expect(articles.length).toBeGreaterThan(0)
  expect(archives.length).toBeGreaterThan(0)
  expect(articles.every((item) => !item.metadata.archived)).toBe(true)
  expect(archives.every((item) => item.metadata.archived)).toBe(true)
  expect(
    articles.find((item) => item.slug === 'my-custom-nas')?.metadata
      .maybeLegacy,
  ).toBe(true)
  expect(archives.some((item) => item.slug === 'axios-ie9')).toBe(true)
  expect(archives.some((item) => item.slug === 'github-upload-delete')).toBe(
    true,
  )
  const slugs = [...articles, ...archives].map((item) => item.slug)
  expect(new Set(slugs).size).toBe(slugs.length)
  const archiveCount = archives.length
  archives.pop()
  expect(await getMetaCache('archive', 'zh')).toHaveLength(archiveCount)
})
