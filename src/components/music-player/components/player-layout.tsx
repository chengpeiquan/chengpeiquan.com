import { Progress } from 'blackwork'
import type React from 'react'
import type { BgmConfig } from '@/config/content-config'
import { cn } from '@/utils'
import { timeDisplay } from '../use-music-player'

interface PlayerLayoutProps extends Pick<BgmConfig, 'title' | 'musician'> {
  isMobile: boolean
  disc: React.ReactNode
  progress: number
  currentTime: number
  duration: number
  loading: boolean
}

export const PlayerLayout: React.FC<PlayerLayoutProps> = ({
  isMobile,
  disc,
  title,
  musician,
  progress,
  currentTime,
  duration,
  loading,
}) => {
  const trackInfo = (
    <div
      className={cn('flex gap-2 overflow-hidden', {
        'flex-1 flex-col justify-center': isMobile,
        'items-center': !isMobile,
      })}
    >
      <span className="line-clamp-2 text-base font-medium text-foreground">
        {title}
      </span>

      {Boolean(musician) && (
        <span className="truncate text-xs text-muted-foreground">
          {musician}
        </span>
      )}
    </div>
  )
  const timeline = (
    <div className="flex w-full shrink-0 items-center gap-3">
      <Progress
        value={progress}
        max={100}
        className="flex h-1 flex-1 overflow-hidden"
      />
      <span
        className={cn('flex shrink-0 text-xs text-muted-foreground', {
          invisible: loading,
          'w-[80px] justify-end': !isMobile,
        })}
      >
        {timeDisplay(currentTime)} / {timeDisplay(duration)}
      </span>
    </div>
  )

  if (isMobile) {
    return (
      <div className="flex size-full flex-col gap-3">
        <div className="flex flex-1 gap-3 overflow-hidden">
          {disc}
          {trackInfo}
        </div>
        {timeline}
      </div>
    )
  }

  return (
    <div className="flex size-full gap-3">
      {disc}
      <div className="flex flex-1 flex-col justify-center gap-2 overflow-hidden">
        {trackInfo}
        {timeline}
      </div>
    </div>
  )
}
