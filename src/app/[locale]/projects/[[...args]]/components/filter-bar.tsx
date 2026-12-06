import { FluidGlass } from 'blackwork'
import { getTranslations } from 'next-intl/server'
import {
  ExtraTag,
  ProjectTag,
  extraTagNameMapping,
  isExtraTag,
  projectTagNameMapping,
  projectTotalMap,
} from '@/config/project-config'
import { type PropsWithLocale } from '@/config/route-config'
import { Link } from '@/navigation'

const tagList = [ExtraTag.All, ...(Object.values(ProjectTag) as ProjectTag[])]

interface FilterBarProps extends PropsWithLocale {
  tag: ExtraTag | ProjectTag
}

export const FilterBar = async ({ locale, tag }: FilterBarProps) => {
  const t = await getTranslations({
    locale,
    namespace: 'projectConfig',
  })

  const extraMapping = extraTagNameMapping[locale]
  const baseMapping = projectTagNameMapping[locale]

  return (
    <nav aria-label={t('categories')}>
      <FluidGlass
        surface={false}
        leaveDelay={500}
        className="flex flex-wrap items-center gap-1"
      >
        {tagList.map((category) => {
          const isExtra = isExtraTag(category)
          const label = isExtra ? extraMapping[category] : baseMapping[category]
          const current = tag === category

          return (
            <Link
              key={category}
              href={isExtra ? '/projects' : `/projects/${category}`}
              data-fluid-glass-item=""
              aria-current={current ? 'page' : undefined}
              variant={current ? 'inherit' : 'secondary'}
              strong={current}
              className="text-sm"
            >
              {label} ({projectTotalMap[category]})
            </Link>
          )
        })}
      </FluidGlass>
    </nav>
  )
}
