'use client'

import { clipboard } from '@bassist/utils'
import { Button } from 'blackwork'
import { Check, Link as LinkIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import React, { useEffect, useRef, useState } from 'react'
import { FloatingAction } from '@/components/layouts/floating-actions'
import { floatingActionButtonStyle } from '@/config/style-config'

export const CopyLinkButton: React.FC = () => {
  const t = useTranslations('basicConfig.copyLink')
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  )

  useEffect(
    () => () => {
      clearTimeout(resetTimer.current)
    },
    [],
  )

  const onCopy = async () => {
    clearTimeout(resetTimer.current)

    try {
      // Share the whole article rather than the currently selected TOC heading.
      const url = new URL(window.location.href)
      url.hash = ''
      url.search = ''
      const copied = await clipboard.write(url.href)
      setStatus(copied ? 'copied' : 'failed')
    } catch {
      setStatus('failed')
    }

    resetTimer.current = setTimeout(() => {
      setStatus('idle')
    }, 2500)
  }

  return (
    <FloatingAction id="copyLink">
      <Button
        type="button"
        variant="glass"
        size="icon"
        style={floatingActionButtonStyle}
        aria-label={t('label')}
        title={t('label')}
        onClick={onCopy}
      >
        {status === 'copied' ? (
          <Check className="size-4" aria-hidden="true" />
        ) : (
          <LinkIcon className="size-4" aria-hidden="true" />
        )}
      </Button>
      <output
        className={
          status === 'idle'
            ? 'sr-only'
            : `
              pointer-events-none absolute top-1/2 right-full mr-3 w-max
              max-w-56 -translate-y-1/2 rounded-md border bg-popover px-3 py-2
              text-sm text-popover-foreground shadow-md
            `
        }
      >
        {status === 'idle' ? '' : t(status)}
      </output>
    </FloatingAction>
  )
}
