import { Avatar, AvatarFallback, AvatarImage, Button } from 'blackwork'
import { Pause, Play } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type React from 'react'
import type { BgmConfig } from '@/config/content-config'
import { cn } from '@/utils'

interface MusicDiscProps extends Required<
  Pick<BgmConfig, 'title' | 'musician' | 'albumCover'>
> {
  isMobile: boolean
  style: React.CSSProperties
  playing: boolean
  togglePlay: () => void
}

export const MusicDisc: React.FC<MusicDiscProps> = ({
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
          className="box-border overflow-hidden rounded-full border border-solid border-input"
          src={albumCover}
          alt={fullName}
        />
        <AvatarFallback>{fullName}</AvatarFallback>
      </Avatar>

      <div className="absolute top-0 left-0 z-10 flex size-full items-center justify-center">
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
