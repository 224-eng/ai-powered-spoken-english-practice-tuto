"use client";

import { useState, useRef, useCallback } from "react";

interface UseRecorderOptions {
  maxDuration?: number; // 最大录音时长（毫秒），默认 60000ms (1分钟)
  onMaxDuration?: () => void; // 达到最大时长时的回调
  onRecordingComplete?: (audioBlob: Blob) => void; // 录音完成回调
}

interface UseRecorderReturn {
  isRecording: boolean;
  isPaused: boolean;
  recordingTime: number; // 当前录音时长（毫秒）
  audioBlob: Blob | null;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  pauseRecording: () => void;
  resumeRecording: () => void;
  clearRecording: () => void;
  error: string | null;
}

// 将音频 ArrayBuffer 转换为 WAV 格式
function arrayBufferToWav(buffer: ArrayBuffer, sampleRate: number): Blob {
  const view = new DataView(buffer);
  const numChannels = 1;
  const bitsPerSample = 16;
  const dataLength = buffer.byteLength;
  const headerLength = 44;
  const wav = new ArrayBuffer(headerLength + dataLength);
  const wavView = new DataView(wav);

  // WAV header
  writeString(wavView, 0, "RIFF");
  wavView.setUint32(4, 36 + dataLength, true);
  writeString(wavView, 8, "WAVE");
  writeString(wavView, 12, "fmt ");
  wavView.setUint32(16, 16, true);
  wavView.setUint16(20, 1, true); // PCM
  wavView.setUint16(22, numChannels, true);
  wavView.setUint32(24, sampleRate, true);
  wavView.setUint32(28, sampleRate * numChannels * bitsPerSample / 8, true);
  wavView.setUint16(32, numChannels * bitsPerSample / 8, true);
  wavView.setUint16(34, bitsPerSample, true);
  writeString(wavView, 36, "data");
  wavView.setUint32(40, dataLength, true);

  // Copy audio data
  const audioData = new Uint8Array(buffer);
  const wavData = new Uint8Array(wav, headerLength);
  wavData.set(audioData);

  return new Blob([wav], { type: "audio/wav" });
}

function writeString(view: DataView, offset: number, str: string) {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

export function useRecorder(options: UseRecorderOptions = {}): UseRecorderReturn {
  const { maxDuration = 60000, onMaxDuration, onRecordingComplete } = options;

  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const maxDurationTimerRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const updateRecordingTime = useCallback(() => {
    if (startTimeRef.current > 0 && !isPaused) {
      const elapsed = Date.now() - startTimeRef.current - pausedTimeRef.current;
      setRecordingTime(elapsed);
    }
  }, [isPaused]);

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (maxDurationTimerRef.current) {
      clearTimeout(maxDurationTimerRef.current);
      maxDurationTimerRef.current = null;
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    clearTimers();
    setIsRecording(false);
    setIsPaused(false);
  }, [clearTimers]);

  const startRecording = useCallback(async () => {
    try {
      setError(null);
      setAudioBlob(null);
      chunksRef.current = [];
      pausedTimeRef.current = 0;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // 使用 webm 格式录制，之后会转换为 wav
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const webmBlob = new Blob(chunksRef.current, { type: mimeType });
        chunksRef.current = [];

        try {
          // 使用 Web Audio API 转换为 WAV 格式
          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
          const arrayBuffer = await webmBlob.arrayBuffer();
          const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

          // 获取 PCM 数据
          const pcmData = audioBuffer.getChannelData(0);

          // 转换为 16-bit PCM
          const pcm16 = new Int16Array(pcmData.length);
          for (let i = 0; i < pcmData.length; i++) {
            const s = Math.max(-1, Math.min(1, pcmData[i]));
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
          }

          // 转换为 WAV
          const wavBlob = arrayBufferToWav(pcm16.buffer, audioBuffer.sampleRate);
          setAudioBlob(wavBlob);
          onRecordingComplete?.(wavBlob);
        } catch (convertError) {
          console.error("音频转换失败，使用原始格式:", convertError);
          // 转换失败时使用原始 webm 格式
          setAudioBlob(webmBlob);
          onRecordingComplete?.(webmBlob);
        }
      };

      mediaRecorder.start();
      startTimeRef.current = Date.now();
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(updateRecordingTime, 100);

      maxDurationTimerRef.current = setTimeout(() => {
        stopRecording();
        onMaxDuration?.();
      }, maxDuration);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "无法访问麦克风";
      setError(errorMessage);
      console.error("录音启动失败:", err);
    }
  }, [maxDuration, onMaxDuration, stopRecording, updateRecordingTime]);

  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      pausedTimeRef.current = Date.now() - startTimeRef.current - pausedTimeRef.current;
    }
  }, []);

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "paused") {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      startTimeRef.current = Date.now() - pausedTimeRef.current;
    }
  }, []);

  const clearRecording = useCallback(() => {
    setAudioBlob(null);
    setRecordingTime(0);
    setError(null);
    chunksRef.current = [];
  }, []);

  return {
    isRecording,
    isPaused,
    recordingTime,
    audioBlob,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    clearRecording,
    error,
  };
}
