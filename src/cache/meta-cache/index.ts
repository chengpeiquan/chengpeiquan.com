import { type MetaCacheItem } from '@/config/cache-config'
import { type ListFolder } from '@/config/content-config'
import { type Locale } from '@/config/locale-config'

const loaders = {
  archive: (locale: Locale) => import(`./archive-${locale}.json`),
  article: (locale: Locale) => import(`./article-${locale}.json`),
  cookbook: (locale: Locale) => import(`./cookbook-${locale}.json`),
} satisfies Record<
  ListFolder | 'archive',
  (locale: Locale) => Promise<{ default: MetaCacheItem[] }>
>

export const getMetaCache = async (
  folder: keyof typeof loaders,
  locale: Locale,
): Promise<MetaCacheItem[]> => {
  try {
    const items: MetaCacheItem[] = (await loaders[folder](locale)).default ?? []
    // JSON modules are shared across requests. Give callers their own array
    // so in-place operations such as homepage shuffling cannot reorder lists.
    return [...items]
  } catch (e) {
    console.error('[getMetaCache]', e)
    return []
  }
}
