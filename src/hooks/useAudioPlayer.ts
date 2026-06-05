"use client";

import { useState, useRef, useCallback } from "react";

interface UseAudioPlayerReturn {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  progress: number; // 0-100
  play: (audioUrl: string) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  seek: (time: number) => void;
  error: string | null;
}

export function useAudioPlayer(): UseAudioPlayerReturn {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const clearUpdateInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startUpdateInterval = useCallback(() => {
    clearUpdateInterval();
    intervalRef.current = setInterval(() => {
      if (audioRef.current) {
        setCurrentTime(audioRef.current.currentTime);
      }
    }, 100);
  }, [clearUpdateInterval]);

  const cleanup = useCallback(() => {
    clearUpdateInterval();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, [clearUpdateInterval]);

  const play = useCallback((audioUrl: string) => {
    try {
      setError(null);
      cleanup();

      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onloadedmetadata = () => {
        setDuration(audio.duration);
      };

      audio.onplay = () => {
        setIsPlaying(true);
        startUpdateInterval();
      };

      audio.onpause = () => {
        setIsPlaying(false);
        clearUpdateInterval();
      };

      audio.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
        clearUpdateInterval();
      };

      audio.onerror = () => {
        setError("音频播放失败");
        setIsPlaying(false);
        clearUpdateInterval();
      };

      audio.play();
    } catch (err) {
      setError(err instanceof Error ? err.message : "播放失败");
    }
  }, [cleanup, startUpdateInterval, clearUpdateInterval]);

  const pause = useCallback(() => {
    if (audioRef.current && isPlaying) {
      audioRef.current.pause();
    }
  }, [isPlaying]);

  const resume = useCallback(() => {
    if (audioRef.current && !isPlaying) {
      audioRef.current.play();
    }
  }, [isPlaying]);

  const stop = useCallback(() => {
    cleanup();
  }, [cleanup]);

  const seek = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return {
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
  };
}
