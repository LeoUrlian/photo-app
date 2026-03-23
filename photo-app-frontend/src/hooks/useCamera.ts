import type { UseCameraReturn } from '@/types/camera';
import { useRef, useState, useEffect } from 'react';

export function useCamera(): UseCameraReturn {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startCamera = async (): Promise<void> => {
    if (streamRef.current) return;

    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1080 },
          height: { ideal: 1920 },
          aspectRatio: { ideal: 9 / 16 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setReady(true);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Erro ao acessar câmera';
      setError(message);
    }
  };

  const stopCamera = (): void => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setReady(false);
  };

  const capturePhoto = (): string | null => {
    const video = videoRef.current;
    if (!video) return null;

    const w = video.videoWidth || 1080;
    const h = video.videoHeight || 1920;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, w, h);

    return canvas.toDataURL('image/jpeg', 0.95);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  return { videoRef, ready, error, startCamera, stopCamera, capturePhoto };
}
