import { isUndefined } from '@bassist/utils'
import { FluidGlass, Separator } from 'blackwork'
import React from 'react'
import {
  type CategoryConfigItem,
  type CategoryGroup,
  allCategory,
  categoryGroupTitleConfig,
} from '@/config/content-config'
import { type Locale } from '@/config/locale-config'
import { isMobileDevice } from '@/config/middleware-config'
import { Link } from '@/navigation'
import { cn } from '@/utils'
import { Collapsible } from '../shared/collapsible'

interface CategoryItem extends CategoryConfigItem {
  href: string
  active: boolean
}

const Links: React.FC<{
  label: string
  links: CategoryItem[]
  locale: Locale
}> = ({ label, links, locale }) => (
  <nav aria-label={label}>
    <FluidGlass
      surface={false}
      leaveDelay={500}
      className="flex flex-wrap items-center gap-1"
    >
      {links.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          data-fluid-glass-item=""
          aria-current={item.active ? 'page' : undefined}
          className="text-sm"
          variant={item.active ? 'inherit' : 'secondary'}
          strong={item.active}
        >
          {item.label[locale]}
        </Link>
      ))}
    </FluidGlass>
  </nav>
)

interface CategoryLinksProps {
  action?: React.ReactNode
  title?: string
  className?: string
  locale: Locale
  group: CategoryGroup
  categories: CategoryConfigItem[]
  category?: string // Active category
  collapsible?: boolean
  collapsibleTitle?: string
}

const LinksContent = async ({
  locale,
  group,
  category,
  categories,
  collapsible = false,
  collapsibleTitle = '',
}: CategoryLinksProps) => {
  const isMobile = await isMobileDevice()

  const links = [allCategory, ...categories].map<CategoryItem>((i) => {
    const href = !i.slug
      ? `/${group}/1` // All
      : `/${group}/${i.slug}/1` // Specified category

    const active =
      isUndefined(category) && !i.slug
        ? true // All
        : i.slug === category // Specified category

    return { ...i, href, active }
  })

  const navigation = (
    <Links
      label={categoryGroupTitleConfig[group][locale]}
      links={links}
      locale={locale}
    />
  )

  if (collapsible && isMobile) {
    return <Collapsible title={collapsibleTitle}>{navigation}</Collapsible>
  }

  return navigation
}

export const CategoryLinks: React.FC<CategoryLinksProps> = (props) => {
  const cls = cn('mb-4 flex w-full flex-col gap-4', props.className)

  if (!props.categories.length && !props.title) return null
  return (
    <div className={cls}>
      {props.action || props.title ? (
        <div className="flex min-h-[50px] items-center justify-between gap-2 sm:gap-4">
          <div className="min-w-0 **:data-fluid-glass-item:max-sm:px-2!">
            {props.title ? (
              <h1 className="text-sm font-medium">{props.title}</h1>
            ) : (
              <LinksContent {...props} />
            )}
          </div>
          {props.action}
        </div>
      ) : (
        <LinksContent {...props} />
      )}
      <Separator />
    </div>
  )
}
