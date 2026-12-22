import { Button, GlassMaterial } from 'blackwork'
import { Disc3 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import React, { memo, useEffect, useMemo, useState } from 'react'
import { FloatingAction } from '@/components/layouts/floating-actions'
import { type BgmConfig } from '@/config/content-config'
import { floatingActionButtonStyle } from '@/config/style-config'
import { cn } from '@/utils'
import { MusicDisc } from './components/music-disc'
import { PlayerLayout } from './components/player-layout'
import { useMusicPlayer } from './use-music-player'

interface MusicPlayerProps
  extends
    Omit<React.AudioHTMLAttributes<HTMLAudioElement>, 'src' | 'title'>,
    BgmConfig {
  isMobile: boolean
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
  }, [audioRef, setDuration, setLoading])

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
          isMobile={isMobile}
          disc={discRender}
          title={title}
          musician={musician}
          progress={progress}
          currentTime={currentTime}
          duration={duration}
          loading={loading}
        />
      </div>
    </>
  )
}

const MemoizedMusicPlayer = memo(MusicPlayer)

MemoizedMusicPlayer.displayName = 'MusicPlayer'

export default MemoizedMusicPlayer
