"use client";

import { useEffect, useRef } from "react";
import { useRecorder } from "@/hooks/useRecorder";
import { Button } from "@/components/ui/button";
import { Mic, Square } from "lucide-react";
import { cn } from "@/lib/utils";

interface RecordButtonProps {
  onRecordingComplete: (audioBlob: Blob) => void;
  onMaxDuration?: () => void;
  maxDuration?: number;
  className?: string;
  disabled?: boolean;
}

export function RecordButton({
  onRecordingComplete,
  onMaxDuration,
  maxDuration = 12000,
  className,
  disabled = false,
}: RecordButtonProps) {
  const {
    isRecording,
    recordingTime,
    audioBlob,
    startRecording,
    stopRecording,
    error,
  } = useRecorder({
    maxDuration,
    onMaxDuration,
  });

  const prevIsRecording = useRef(isRecording);

  useEffect(() => {
    if (prevIsRecording.current && !isRecording && audioBlob) {
      onRecordingComplete(audioBlob);
    }
    prevIsRecording.current = isRecording;
  }, [isRecording, audioBlob, onRecordingComplete]);

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const milliseconds = Math.floor((ms % 1000) / 100);
    return `${seconds}.${milliseconds}s`;
  };

  const handleClick = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const progress = (recordingTime / maxDuration) * 100;
  const isNearTimeout = progress > 80;

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <Button
        size="lg"
        variant={isRecording ? "destructive" : "default"}
        className={cn(
          "relative h-16 w-16 rounded-full",
          isRecording && "animate-pulse"
        )}
        onClick={handleClick}
        disabled={disabled}
      >
        {isRecording ? (
          <Square className="h-6 w-6" />
        ) : (
          <Mic className="h-6 w-6" />
        )}
      </Button>

      {isRecording && (
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-sm font-medium tabular-nums">
              {formatTime(recordingTime)}
            </span>
          </div>

          <div className="w-32 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                "h-full transition-all duration-100",
                isNearTimeout ? "bg-red-500" : "bg-foreground"
              )}
              style={{ width: `${progress}%` }}
            />
          </div>

          <span className="text-xs text-muted-foreground">
            最大时长 {formatTime(maxDuration)}
          </span>
        </div>
      )}

      {!isRecording && (
        <span className="text-sm text-muted-foreground">
          点击开始录音
        </span>
      )}

      {error && (
        <span className="text-sm text-red-500">{error}</span>
      )}
    </div>
  );
}
