import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Separator,
} from 'blackwork'
import { CircleHelp } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { type PropsWithLocale } from '@/config/route-config'
import { ExternalLink } from '@/navigation'

export const DataDescription = async ({ locale }: PropsWithLocale) => {
  const t = await getTranslations({
    locale,
    namespace: 'projectConfig.dataDescription',
  })

  return (
    <Dialog disablePointerDismissal>
      <DialogTrigger
        render={
          <Button
            type="button"
            size="icon"
            variant="glass"
            title={t('title')}
            aria-label={t('title')}
          />
        }
      >
        <CircleHelp className="size-5 cursor-pointer text-muted-foreground" />
      </DialogTrigger>

      <DialogContent
        appearance="glass"
        closeButtonVisible={false}
        className="
          w-[calc(100%-2rem)] grid-rows-[minmax(0,1fr)]
          [&>.bw-glass-dialog-body]:grid-rows-[auto_minmax(0,1fr)_auto]
        "
      >
        <DialogHeader className="gap-3 space-y-0 text-left">
          <DialogTitle>{t('title')}</DialogTitle>

          <Separator />
        </DialogHeader>

        <DialogDescription className="
          min-h-0 overflow-y-auto overscroll-contain leading-relaxed
        ">
          <ol
            className="ml-4 flex list-decimal flex-col gap-2 wrap-anywhere"
          >
            {Array(4)
              .fill('')
              .map((_, idx) => {
                const content = (() => {
                  if (idx === 1) {
                    return t.rich('list.1', {
                      // oxlint-disable-next-line react/no-unstable-nested-components
                      more: (chunks) => (
                        <ExternalLink
                          variant="secondary"
                          underline
                          href="https://blog.npmjs.org/post/92574016600/numeric-precision-matters-how-npm-download-counts-work.html"
                        >
                          {chunks}
                        </ExternalLink>
                      ),
                    })
                  }
                  return t(`list.${idx}`)
                })()

                return <li key={idx}>{content}</li>
              })}
          </ol>
        </DialogDescription>

        <DialogFooter>
          <DialogClose render={<Button variant="glass-primary" />}>
            {t('okText')}
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
