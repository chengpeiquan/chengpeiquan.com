import { type ExternalLinkProps } from 'blackwork'
import { Button } from 'blackwork/rsc'
import { type LucideProps } from 'lucide-react'
import React from 'react'

export interface LinkIconButtonProps extends Pick<
  ExternalLinkProps,
  'href' | 'title'
> {
  ariaLabel: string
  icon: React.FC<LucideProps>
}

export const LinkIconButton: React.FC<LinkIconButtonProps> = ({
  ariaLabel,
  href,
  title,
  icon: ButtonIcon,
}) => {
  return (
    <Button asChild variant="glass" size="icon" className="shrink-0">
      <a
        data-project-action=""
        aria-label={ariaLabel}
        href={href}
        rel="nofollow noopener noreferrer"
        target="_blank"
        title={title}
      >
        <ButtonIcon className="size-5" />
      </a>
    </Button>
  )
}
