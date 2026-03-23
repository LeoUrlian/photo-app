import { NexLogo } from '@/components/NexLogo';
import type {
  DoneLocationState,
  ReviewLocationState,
  UploadPhotoResponse,
} from '@/types';
import api from '@/utils/api';
import axios from 'axios';
import { ArrowRight, Loader2, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function ReviewScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as ReviewLocationState | null;

  console.log('📸 ReviewScreen state:', state);

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!state?.compositeUrl) {
      navigate('/promotor/capture', { replace: true });
    }
  }, [state, navigate]);

  if (!state?.compositeUrl) return null;

  const { compositeUrl, compositeBlob } = state;

  const handleApprove = async () => {
    setUploading(true);
    setError('');

    console.log('🔑 Token:', localStorage.getItem('nex_token'));
    console.log(
      '🔑 Header axios:',
      api.defaults.headers.common['Authorization'],
    );

    try {
      const formData = new FormData();

      if (compositeBlob) {
        formData.append('photo', compositeBlob, `photo_${Date.now()}.jpg`);
      } else {
        const res = await fetch(compositeUrl);
        const blob = await res.blob();
        formData.append('photo', blob, `photo_${Date.now()}.jpg`);
      }

      const { data } = await api.post<UploadPhotoResponse>(
        '/photos/upload',
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        },
      );

      if (compositeUrl.startsWith('blob:')) URL.revokeObjectURL(compositeUrl);

      const next: DoneLocationState = { photoId: data.id, qrUrl: data.qrCode };
      navigate('/promotor/done', { state: next });
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? 'Erro ao enviar foto. Tente novamente.'
        : 'Erro inesperado.';
      setError(message);
    } finally {
      setUploading(false);
    }
  };

  const handleRetake = () => {
    if (compositeUrl.startsWith('blob:')) URL.revokeObjectURL(compositeUrl);
    navigate('/promotor/capture', { replace: true });
  };

  return (
    <div className="screen animate-fade-in">
      <div className="nex-header flex-shrink-0">
        <NexLogo />
        <span className="text-xs font-mono text-nex-text-muted uppercase tracking-widest">
          we make tech simple_
        </span>
      </div>

      <div className="flex-1 relative overflow-hidden bg-black">
        <img
          src={compositeUrl}
          alt="Foto capturada com moldura"
          className="absolute inset-0 w-full h-full object-contain"
        />
      </div>

      <div className="flex-shrink-0 border-t border-nex-border px-6 py-2 text-center">
        <span className="text-xs font-mono text-nex-text-muted">
          we make tech simple_
        </span>
      </div>

      {error && (
        <p className="text-red-500 text-xs text-center px-6 pb-2 animate-fade-in">
          {error}
        </p>
      )}

      <div className="flex-shrink-0 flex gap-0">
        <button
          onClick={handleRetake}
          disabled={uploading}
          className="btn-secondary flex-1 disabled:opacity-40 flex items-center justify-center gap-2"
        >
          <RotateCcw size={16} />
          Refazer
        </button>
        <button
          onClick={handleApprove}
          disabled={uploading}
          className="btn-primary flex-1 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {uploading ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Enviando...
            </>
          ) : (
            <>
              <ArrowRight size={16} /> Continuar
            </>
          )}
        </button>
      </div>
    </div>
  );
}
