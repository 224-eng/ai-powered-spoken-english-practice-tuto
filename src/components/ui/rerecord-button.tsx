"use client";

import { useState } from "react";
import { RecordButton } from "@/components/ui/record-button";
import { AudioPlayer } from "@/components/ui/audio-player";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface ReRecordButtonProps {
  onRecordingComplete: (audioBlob: Blob) => void;
  onReRecord?: () => void;
  maxDuration?: number;
  className?: string;
  disabled?: boolean;
}

export function ReRecordButton({
  onRecordingComplete,
  onReRecord,
  maxDuration = 12000,
  className,
  disabled = false,
}: ReRecordButtonProps) {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isReRecording, setIsReRecording] = useState(false);

  const handleRecordingComplete = (audioBlob: Blob) => {
    const url = URL.createObjectURL(audioBlob);
    setAudioUrl(url);
    onRecordingComplete(audioBlob);
  };

  const handleReRecord = () => {
    setAudioUrl(null);
    setIsReRecording(true);
    onReRecord?.();
  };

  const handleNewRecordingComplete = (audioBlob: Blob) => {
    const url = URL.createObjectURL(audioBlob);
    setAudioUrl(url);
    setIsReRecording(false);
    onRecordingComplete(audioBlob);
  };

  // 已有录音，显示播放器和重录按钮
  if (audioUrl && !isReRecording) {
    return (
      <div className={cn("flex flex-col items-center gap-4", className)}>
        <AudioPlayer audioUrl={audioUrl} />
        <Button
          variant="outline"
          size="sm"
          onClick={handleReRecord}
          disabled={disabled}
        >
          <RotateCcw className="mr-2 h-4 w-4" />
          重新录音
        </Button>
      </div>
    );
  }

  // 重录中或首次录音
  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <RecordButton
        onRecordingComplete={handleNewRecordingComplete}
        maxDuration={maxDuration}
        disabled={disabled}
      />
      {isReRecording && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsReRecording(false)}
        >
          取消重录
        </Button>
      )}
    </div>
  );
}
