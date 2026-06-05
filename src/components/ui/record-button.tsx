"use client";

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
  maxDuration = 60000,
  className,
  disabled = false,
}: RecordButtonProps) {
  const {
    isRecording,
    recordingTime,
    startRecording,
    stopRecording,
    error,
  } = useRecorder({
    maxDuration,
    onMaxDuration,
    onRecordingComplete,
  });

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const handleClick = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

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
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-sm font-medium tabular-nums">
            {formatTime(recordingTime)}
          </span>
          <span className="text-xs text-muted-foreground">/ 1:00</span>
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
