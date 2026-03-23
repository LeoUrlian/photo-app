import { NexLogo } from '@/components/NexLogo';
import type { DoneLocationState } from '@/types';
import { CheckCircle, Flag, QrCode } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';

const AUTO_RETURN_SECONDS = 30;

export default function DoneScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as DoneLocationState | null;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [remaining, setRemaining] = useState(AUTO_RETURN_SECONDS);

  const { qrUrl } = state ?? {};

  useEffect(() => {
    if (!canvasRef.current || !qrUrl) return;
    void QRCode.toCanvas(canvasRef.current, qrUrl, {
      width: 200,
      margin: 2,
      color: { dark: '#1A1A1A', light: '#FFFFFF' },
    });
  }, [qrUrl]);

  useEffect(() => {
    if (remaining <= 0) return;
    const t = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [remaining]);

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      navigate('/promotor', { replace: true });
    }, AUTO_RETURN_SECONDS * 1000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [navigate]);

  const handleFinish = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    navigate('/promotor', { replace: true });
  };

  if (!qrUrl) {
    navigate('/promotor', { replace: true });
    return null;
  }

  return (
    <div className="screen animate-fade-in">
      <div className="nex-header flex-shrink-0">
        <NexLogo />
        <span className="text-xs font-mono text-nex-text-muted uppercase tracking-widest">
          we make tech simple_
        </span>
      </div>

      <div className="flex-1 overflow-y-auto flex flex-col items-center justify-center px-8 py-6 gap-6 animate-slide-up">
        <CheckCircle size={40} className="text-nex-accent" strokeWidth={1.5} />

        <h2 className="font-display font-black text-5xl text-nex-text tracking-tighter text-center">
          Obrigado!
        </h2>
        <p className="font-body text-base text-nex-text-muted text-center leading-relaxed max-w-[260px]">
          Escaneie o QR Code abaixo para baixar sua foto.
        </p>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-nex-border flex flex-col items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-mono text-nex-text-muted uppercase tracking-widest">
            <QrCode size={12} />
            Fazer download
          </div>
          <canvas ref={canvasRef} className="rounded-lg" />
        </div>

        <p className="text-xs font-mono text-nex-text-muted">
          Voltando automaticamente em{' '}
          <span className="font-medium text-nex-text">{remaining}</span>s
        </p>
      </div>

      <div className="flex-shrink-0">
        <button
          onClick={handleFinish}
          className="btn-primary flex items-center justify-center gap-2"
        >
          <Flag size={16} />
          Finalizar
        </button>
      </div>
    </div>
  );
}
