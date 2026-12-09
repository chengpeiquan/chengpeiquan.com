import { notFound } from 'next/navigation'
import { getRequestConfig } from 'next-intl/server'
import { type Locale, locales } from '@/config/locale-config'

export default getRequestConfig(async (request) => {
  // oxlint-disable-next-line typescript/no-deprecated -- app/layout.tsx has no locale root parameter.
  const locale = await request.requestLocale

  if (!locale || !locales.includes(locale as Locale)) {
    notFound()
  }

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default,
  }
})
