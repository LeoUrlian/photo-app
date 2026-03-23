import { useCamera } from '@/hooks/useCamera';
import type { ReviewLocationState } from '@/types';
import { applyFrame } from '@/utils/canvasUtils';
import { CaptureState } from '@/utils/enum';
import { Loader2, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function CaptureScreen() {
  const FRAME_URL = '/frame.png';

  const navigate = useNavigate();
  const { videoRef, ready, error, startCamera, stopCamera, capturePhoto } =
    useCamera();

  const [captureState, setCaptureState] = useState<CaptureState>(
    CaptureState.Loading,
  );
  const [countdown, setCountdown] = useState(3);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    let cancelled = false;

    console.log('🎥 Iniciando câmera...');

    const init = async () => {
      try {
        await startCamera();
        console.log('✅ Câmera iniciada, ready:', ready);
        if (!cancelled) setCaptureState(CaptureState.Ready);
      } catch (err) {
        console.error('❌ Erro no startCamera:', err);
      }
    };

    void init();

    return () => {
      cancelled = true;
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (captureState !== CaptureState.Countdown) return;
    if (countdown === 0) {
      const t = setTimeout(() => {
        setFlash(true);
        setCaptureState(CaptureState.Flash);
      }, 0);
      return () => clearTimeout(t);
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [captureState, countdown]);

  useEffect(() => {
    if (captureState !== CaptureState.Flash) return;

    let cancelled = false;

    const run = async () => {
      const photoDataUrl = capturePhoto();
      if (!photoDataUrl || cancelled) return;

      let compositeUrl: string;
      let compositeBlob: Blob | null = null;

      try {
        compositeBlob = await applyFrame(photoDataUrl, FRAME_URL);
        compositeUrl = URL.createObjectURL(compositeBlob);
      } catch {
        compositeUrl = photoDataUrl;
      }

      if (cancelled) return;

      console.log('🚀 Navegando para review com state:', {
        compositeUrl,
        compositeBlob,
      });
      const state: ReviewLocationState = { compositeUrl, compositeBlob };
      navigate('/promotor/review', { state });
    };

    const t = setTimeout(() => void run(), 500);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [captureState]);

  const handleCapture = () => {
    if (captureState !== CaptureState.Ready) return;
    setCountdown(3);
    setCaptureState(CaptureState.Countdown);
  };

  const isLoading =
    captureState === CaptureState.Loading ||
    captureState === CaptureState.Processing;
  console.log(
    '🔄 Render — captureState:',
    captureState,
    '| ready:',
    ready,
    '| error:',
    error,
    '| isLoading:',
    isLoading,
  );
  return (
    <div className="screen bg-black p-4">
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ transform: 'scaleX(-1)' }}
        playsInline
        muted
      />

      <img
        src={FRAME_URL}
        alt=""
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        onError={(e) =>
          ((e.currentTarget as HTMLImageElement).style.display = 'none')
        }
      />

      {flash && (
        <div
          className="absolute inset-0 bg-white shutter-flash pointer-events-none z-20"
          onAnimationEnd={() => setFlash(false)}
        />
      )}

      {captureState === CaptureState.Countdown && countdown > 0 && (
        <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
          <span
            key={countdown}
            className="font-display font-black text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] animate-countdown"
            style={{ fontSize: '9rem', lineHeight: 1 }}
          >
            {countdown}
          </span>
        </div>
      )}

      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-10">
          <Loader2
            size={40}
            className="text-white animate-spin"
            strokeWidth={1.5}
          />
          <p className="text-white text-sm font-body mt-4 opacity-70">
            {captureState === CaptureState.Loading
              ? 'Abrindo câmera...'
              : 'Processando...'}
          </p>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-10 px-8 text-center">
          <p className="text-white font-body text-base mb-6">{error}</p>
          <button
            onClick={startCamera}
            className="btn-primary max-w-xs flex items-center justify-center gap-2"
          >
            <RotateCcw size={16} />
            Tentar novamente
          </button>
        </div>
      )}

      {ready && captureState === CaptureState.Ready && (
        <div className="absolute bottom-0 left-0 right-0 pb-8 flex justify-center z-10">
          <button
            onClick={handleCapture}
            aria-label="Capturar foto"
            className="relative w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/60
                       flex items-center justify-center active:scale-95 transition-transform duration-150"
          >
            <div className="w-14 h-14 rounded-full bg-white shadow-lg" />
          </button>
        </div>
      )}
    </div>
  );
}
