import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Progress,
  GlassMaterial,
} from 'blackwork'
import { Disc3, Pause, Play } from 'lucide-react'
import { useTranslations } from 'next-intl'
import React, { memo, useEffect, useMemo, useState } from 'react'
import { FloatingAction } from '@/components/layouts/floating-actions'
import { type BgmConfig } from '@/config/content-config'
import { floatingActionButtonStyle } from '@/config/style-config'
import { cn } from '@/utils'
import { timeDisplay, useMusicPlayer } from './use-music-player'

interface MusicPlayerProps
  extends
    Omit<React.AudioHTMLAttributes<HTMLAudioElement>, 'src' | 'title'>,
    BgmConfig {
  isMobile: boolean
}

interface MusicDiscProps extends Required<
  Pick<
    MusicPlayerProps,
    'title' | 'musician' | 'albumCover' | 'style' | 'isMobile'
  >
> {
  playing: boolean
  togglePlay: () => void
}

const MusicDisc: React.FC<MusicDiscProps> = ({
  isMobile,
  musician,
  title,
  albumCover,
  style,
  playing,
  togglePlay,
}) => {
  const t = useTranslations('basicConfig.musicPlayer')
  const ButtonIcon = playing ? Pause : Play
  const fullName = `${title}-${musician}`

  return (
    <div
      className={cn(
        'relative flex shrink-0 overflow-hidden rounded-full',
        isMobile ? 'size-[90px]' : 'size-[66px]',
      )}
    >
      <Avatar
        className={cn(
          'size-full',
          'box-border border border-solid border-input p-3',
          { 'animate-spin': playing },
        )}
        style={{
          ...style,
          backgroundImage: `url('https://cdn.chengpeiquan.com/img/2024/11/202412212136847.png?x-oss-process=image/interlace,1')`,
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
        }}
      >
        <AvatarImage
          className="
            box-border overflow-hidden rounded-full border border-solid
            border-input
          "
          src={albumCover}
          alt={fullName}
        />
        <AvatarFallback>{fullName}</AvatarFallback>
      </Avatar>

      <div
        className="
          absolute top-0 left-0 z-10 flex size-full items-center justify-center
        "
      >
        <Button
          variant="ghost"
          size="icon"
          className="size-full bg-transparent!"
          aria-label={t(playing ? 'pause' : 'play')}
          title={t(playing ? 'pause' : 'play')}
          onClick={togglePlay}
        >
          <ButtonIcon className={cn(isMobile ? 'size-10' : 'size-6')} />
        </Button>
      </div>
    </div>
  )
}

const Musician: React.FC<
  Pick<MusicPlayerProps, 'title' | 'musician' | 'isMobile'>
> = ({ isMobile, title, musician }) => {
  return (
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
}

interface PlayerLayoutProps {
  discRender: React.ReactNode
  musicianRender: React.ReactNode
  progressRender: React.ReactNode
  timeRender: React.ReactNode
}

const DesktopPlayerLayout: React.FC<PlayerLayoutProps> = ({
  discRender,
  musicianRender,
  progressRender,
  timeRender,
}) => {
  return (
    <div className="flex size-full gap-3">
      {discRender}

      <div className="flex flex-1 flex-col justify-center gap-2 overflow-hidden">
        {musicianRender}

        <div className="flex w-full shrink-0 items-center gap-3">
          {progressRender}
          {timeRender}
        </div>
      </div>
    </div>
  )
}

const MobilePlayerLayout: React.FC<PlayerLayoutProps> = ({
  discRender,
  musicianRender,
  progressRender,
  timeRender,
}) => {
  return (
    <div className="flex size-full flex-col gap-3">
      <div className="flex flex-1 gap-3 overflow-hidden">
        {discRender}
        {musicianRender}
      </div>

      <div className="flex w-full shrink-0 items-center gap-3">
        {progressRender}
        {timeRender}
      </div>
    </div>
  )
}

const MusicPlayer: React.FC<MusicPlayerProps> = ({
  isMobile,
  src,
  title,
  musician = '',
  albumCover,
  loop = true,
  preload = 'auto',
  controls = true,
  ...rest
}) => {
  const {
    audioRef,

    loading,
    setLoading,

    playing,
    togglePlay,

    duration,
    setDuration,

    currentTime,
    setCurrentTime,

    progress,
  } = useMusicPlayer()

  const [visible, setVisible] = useState(!isMobile)

  const animationStyle: React.CSSProperties = useMemo(
    () => ({
      animationDuration: playing ? '3000ms' : undefined,
    }),
    [playing],
  )

  const t = useTranslations('basicConfig.musicPlayer')

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || audio.readyState < HTMLMediaElement.HAVE_METADATA) return
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      setDuration(audio.duration)
      setLoading(false)
    }
  }, [audioRef, setDuration, setLoading, src])

  const discRender = useMemo(
    () => (
      <MusicDisc
        isMobile={isMobile}
        title={title}
        musician={musician}
        albumCover={albumCover}
        style={animationStyle}
        playing={playing}
        togglePlay={togglePlay}
      />
    ),
    [
      animationStyle,
      musician,
      albumCover,
      isMobile,
      playing,
      title,
      togglePlay,
    ],
  )

  const musicianRender = useMemo(
    () => <Musician isMobile={isMobile} title={title} musician={musician} />,
    [isMobile, musician, title],
  )

  const progressRender = useMemo(
    () => (
      <Progress
        value={progress}
        max={100}
        className="flex h-1 flex-1 overflow-hidden"
      />
    ),
    [progress],
  )

  const timeRender = useMemo(
    () => (
      <span
        className={cn('flex shrink-0 text-xs text-muted-foreground', {
          invisible: loading,
          'w-[80px] justify-end': !isMobile,
        })}
      >
        {timeDisplay(currentTime)} / {timeDisplay(duration)}
      </span>
    ),
    [currentTime, duration, isMobile, loading],
  )

  const PlayerLayout = useMemo(
    () => (isMobile ? MobilePlayerLayout : DesktopPlayerLayout),
    [isMobile],
  )

  return (
    <>
      <FloatingAction id="musicPlayer">
        <Button
          type="button"
          size="icon"
          variant="glass"
          aria-label={t(visible ? 'hide' : 'show')}
          title={t(visible ? 'hide' : 'show')}
          aria-expanded={visible}
          style={floatingActionButtonStyle}
          onClick={() => {
            setVisible((v) => !v)
          }}
        >
          <Disc3
            className={cn('size-5', { 'animate-spin': playing })}
            style={animationStyle}
          />
        </Button>
      </FloatingAction>

      <div
        className={cn(
          'fixed right-[72px]',
          'not-prose bg-background',
          'box-border flex items-center justify-between gap-6 p-3',
          'rounded-full border border-solid border-input',
          visible ? 'flex' : 'hidden',
          'bw-glass-player',
          {
            'right-[72px] bottom-[20px] left-[20px] h-[144px] rounded-[28px]':
              isMobile,
            'right-[64px] bottom-[12px] h-[92px] w-[360px]': !isMobile,
          },
        )}
        style={{ zIndex: 10 }}
      >
        <audio
          {...rest}
          ref={audioRef}
          className="hidden"
          src={src}
          loop={loop}
          preload={preload}
          controls={controls}
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration)
            setLoading(false)
          }}
          onDurationChange={(e) => {
            if (Number.isFinite(e.currentTarget.duration)) {
              setDuration(e.currentTarget.duration)
              setLoading(false)
            }
          }}
          onTimeUpdate={() => {
            const ctime = audioRef.current?.currentTime ?? 0
            setCurrentTime(ctime)
          }}
        />

        <GlassMaterial material="panel" refraction={28} blur={5} />

        <PlayerLayout
          discRender={discRender}
          musicianRender={musicianRender}
          progressRender={progressRender}
          timeRender={timeRender}
        />
      </div>
    </>
  )
}

const MemoizedMusicPlayer = memo((props: MusicPlayerProps) => (
  <MusicPlayer {...props} />
))

MemoizedMusicPlayer.displayName = 'MusicPlayer'

export default MemoizedMusicPlayer
