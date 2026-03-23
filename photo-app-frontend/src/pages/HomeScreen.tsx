import { NexLogo } from '@/components/NexLogo';
import { useAuth } from '@/hooks/useAuth';
import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function HomeScreen() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const goToCapture = () => navigate('/promotor/capture');

  return (
    <div className="screen animate-fade-in">
      <div className="absolute inset-0 bg-gradient-to-b from-nex-surface to-nex-bg pointer-events-none" />

      <div className="relative flex flex-col h-full px-8 pb-4">
        <div className="flex justify-center pt-16 pb-12">
          <NexLogo height={54} />
        </div>
      </div>
      <div className="relative flex-1 flex flex-col items-center justify-center gap-2 px-8 m-8">
        <h1 className="font-display font-black text-7xl text-nex-text leading-none tracking-tighter text-center">
          Photo
          <br />
          Opp
        </h1>
      </div>

      <div className="relative flex flex-col pb-4 p-4">
        <button
          className="btn-primary"
          onClick={(e) => {
            e.stopPropagation();
            goToCapture();
          }}
        >
          Iniciar
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            logout();
          }}
          className="flex items-center justify-center gap-2 py-4 mx-0
                     border border-nex-btn text-nex-btn text-base font-medium
                     tracking-wide bg-transparent transition-all duration-200
                     hover:bg-nex-surface active:scale-[0.98] select-none"
        >
          <LogOut size={16} strokeWidth={1.5} />
          Sair
        </button>
      </div>
    </div>
  );
}
