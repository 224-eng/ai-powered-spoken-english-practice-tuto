"use client";

import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { Button } from "@/components/ui/button";
import { Play, Pause, Square } from "lucide-react";
import { cn } from "@/lib/utils";

interface AudioPlayerProps {
  audioUrl: string;
  className?: string;
  autoPlay?: boolean;
  onPlay?: () => void;
  onEnded?: () => void;
}

export function AudioPlayer({
  audioUrl,
  className,
  autoPlay = false,
  onPlay,
  onEnded,
}: AudioPlayerProps) {
  const {
    isPlaying,
    currentTime,
    duration,
    progress,
    play,
    pause,
    resume,
    stop,
    seek,
    error,
  } = useAudioPlayer();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handlePlay = () => {
    if (isPlaying) {
      pause();
    } else if (currentTime > 0) {
      resume();
    } else {
      play(audioUrl);
      onPlay?.();
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    seek(percentage * duration);
  };

  if (error) {
    return (
      <div className={cn("text-sm text-red-500", className)}>
        播放错误：{error}
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8 shrink-0"
        onClick={handlePlay}
      >
        {isPlaying ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="h-4 w-4" />
        )}
      </Button>

      {duration > 0 && (
        <>
          <div
            className="relative h-1.5 w-full cursor-pointer overflow-hidden rounded-full bg-muted"
            onClick={handleSeek}
          >
            <div
              className="absolute left-0 top-0 h-full bg-foreground transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>

          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={stop}
          >
            <Square className="h-3 w-3" />
          </Button>
        </>
      )}
    </div>
  );
}
