import { NexLogo } from '@/components/NexLogo';
import { useAuth } from '@/hooks/useAuth';
import type {
  LogEntry,
  LogsResponse,
  Photo,
  PhotoFilters,
  PhotosResponse,
} from '@/types';
import api from '@/utils/api';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ImageIcon,
  Loader2,
  LogOut,
  ScrollText,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import QRCode from 'qrcode';
import type {
  FilterInputProps,
  MacroCardProps,
  PaginationBtnProps,
} from '@/types/admin';

function MacroCard({ label, value, accent = false }: MacroCardProps) {
  return (
    <div
      className={`rounded-xl p-5 border ${accent ? 'bg-nex-accent/10 border-nex-accent/30' : 'bg-white border-nex-border'}`}
    >
      <p className="text-xs font-mono text-nex-text-muted uppercase tracking-widest mb-1">
        {label}
      </p>
      <p
        className={`font-display font-black text-4xl ${accent ? 'text-nex-accent' : 'text-nex-text'}`}
      >
        {value}
      </p>
    </div>
  );
}

function FilterInput({ label, type, value, onChange }: FilterInputProps) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) =>
    onChange(e.target.value);
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-mono text-nex-text-muted">{label}</label>
      <input
        type={type}
        value={value}
        onChange={handleChange}
        className="border border-nex-border rounded-lg px-3 py-2 text-sm text-nex-text bg-nex-bg
                   focus:outline-none focus:ring-1 focus:ring-nex-accent transition-all"
      />
    </div>
  );
}

function PaginationBtn({
  children,
  onClick,
  disabled = false,
  active = false,
}: PaginationBtnProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-8 h-8 rounded-lg text-sm transition-colors
        ${active ? 'bg-nex-btn text-white' : 'bg-nex-surface text-nex-text-muted hover:text-nex-text'}
        disabled:opacity-30 disabled:cursor-not-allowed`}
    >
      {children}
    </button>
  );
}

function StatusBadge({ status }: { status: number }) {
  const isOk = status >= 200 && status < 300;
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded-full text-xs font-mono
      ${isOk ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
    >
      {status}
    </span>
  );
}

const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;
type PageSize = (typeof PAGE_SIZE_OPTIONS)[number];
type Tab = 'photos' | 'logs';

export default function AdminPanelScreen() {
  const { logout } = useAuth();

  const [photos, setPhotos] = useState<Photo[]>([]);
  const [total, setTotal] = useState(0);
  const [totalFiltered, setTotalFiltered] = useState(0);
  const [photosLoading, setPhotosLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(10);
  const [filters, setFilters] = useState<PhotoFilters>({
    dateFrom: '',
    dateTo: '',
    timeFrom: '',
    timeTo: '',
  });

  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<Tab>('photos');
  const [modalPhoto, setModalPhoto] = useState<Photo | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState('');

  const fetchPhotos = useCallback(async () => {
    setPhotosLoading(true);
    try {
      const params = { page, limit: pageSize, ...filters };
      const { data } = await api.get<PhotosResponse>('/admin/photos', {
        params,
      });
      setPhotos(data.photos);
      setTotal(data.total);
      setTotalFiltered(data.totalFiltered);
    } catch (e) {
      console.error('Erro ao buscar fotos:', e);
    } finally {
      setPhotosLoading(false);
    }
  }, [page, pageSize, filters]);

  const fetchLogs = useCallback(async () => {
    setLogsLoading(true);
    try {
      const { data } = await api.get<LogsResponse>('/admin/logs');
      setLogs(data.logs);
    } catch (e) {
      console.error('Erro ao buscar logs:', e);
    } finally {
      setLogsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPhotos();
  }, [fetchPhotos]);

  useEffect(() => {
    if (activeTab === 'logs') void fetchLogs();
  }, [activeTab, fetchLogs]);

  useEffect(() => {
    if (!modalPhoto?.qrUrl) return;
    void QRCode.toDataURL(modalPhoto.qrUrl, {
      width: 200,
      margin: 2,
      color: { dark: '#1A1A1A', light: '#FFFFFF' },
    }).then(setQrDataUrl);
  }, [modalPhoto]);

  const handleFilterChange = (key: keyof PhotoFilters, val: string) => {
    setFilters((f) => ({ ...f, [key]: val }));
    setPage(1);
  };

  const handlePageSizeChange = (size: PageSize) => {
    setPageSize(size);
    setPage(1);
  };

  const handleOpenModal = (photo: Photo) => {
    setQrDataUrl('');
    setModalPhoto(photo);
  };

  const downloadLogs = async () => {
    const { data } = await api.get<Blob>('/admin/logs/download', {
      responseType: 'blob',
    });
    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = `logs_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalPages = Math.ceil(totalFiltered / pageSize);

  return (
    <div className="min-h-screen bg-nex-bg font-body">
      <header className="bg-nex-bg border-b border-nex-border px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <NexLogo />
        <nav className="flex items-center gap-1">
          {(['photos', 'logs'] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium rounded-full transition-colors duration-150
                ${activeTab === tab ? 'bg-nex-btn text-white' : 'text-nex-text-muted hover:text-nex-text'}`}
            >
              {tab === 'photos' ? (
                <>
                  <ImageIcon size={14} /> Fotos
                </>
              ) : (
                <>
                  <ScrollText size={14} /> Logs
                </>
              )}
            </button>
          ))}
        </nav>
        <button
          onClick={logout}
          className="flex items-center gap-1.5 text-xs text-nex-text-muted hover:text-nex-text transition-colors font-mono"
        >
          <LogOut size={14} />
          Sair
        </button>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {activeTab === 'photos' && (
          <>
            <div className="grid grid-cols-2 gap-4 mb-8">
              <MacroCard label="Total de fotos" value={total} />
              <MacroCard
                label="Com filtro aplicado"
                value={totalFiltered}
                accent
              />
            </div>

            <div className="bg-white border border-nex-border rounded-xl p-5 mb-6">
              <p className="flex items-center gap-1.5 text-xs font-mono text-nex-text-muted uppercase tracking-widest mb-4">
                <SlidersHorizontal size={12} /> Filtros
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <FilterInput
                  label="Data inicial"
                  type="date"
                  value={filters.dateFrom}
                  onChange={(v) => handleFilterChange('dateFrom', v)}
                />
                <FilterInput
                  label="Data final"
                  type="date"
                  value={filters.dateTo}
                  onChange={(v) => handleFilterChange('dateTo', v)}
                />
                <FilterInput
                  label="Hora inicial"
                  type="time"
                  value={filters.timeFrom}
                  onChange={(v) => handleFilterChange('timeFrom', v)}
                />
                <FilterInput
                  label="Hora final"
                  type="time"
                  value={filters.timeTo}
                  onChange={(v) => handleFilterChange('timeTo', v)}
                />
              </div>
            </div>

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-nex-text-muted font-mono">
                  Por página:
                </span>
                {PAGE_SIZE_OPTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => handlePageSizeChange(s)}
                    className={`w-8 h-8 text-xs rounded-lg transition-colors
                      ${pageSize === s ? 'bg-nex-btn text-white' : 'bg-nex-surface text-nex-text-muted hover:text-nex-text'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <span className="text-xs text-nex-text-muted font-mono">
                {totalFiltered} resultado{totalFiltered !== 1 ? 's' : ''}
              </span>
            </div>

            {photosLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 size={32} className="animate-spin text-nex-btn" />
              </div>
            ) : photos.length === 0 ? (
              <div className="text-center py-20 text-nex-text-muted font-mono text-sm">
                Nenhuma foto encontrada.
              </div>
            ) : (
              <div className="grid grid-cols-3 md:grid-cols-5 gap-3 mb-6">
                {photos.map((photo) => (
                  <button
                    key={photo.id}
                    onClick={() => handleOpenModal(photo)}
                    className="aspect-[9/16] rounded-xl overflow-hidden border border-nex-border
                               hover:border-nex-btn transition-all duration-200 hover:scale-[1.02] group"
                  >
                    <img
                      src={photo.thumbnailUrl ?? photo.url}
                      alt={`Foto ${photo.id}`}
                      className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                    />
                  </button>
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <PaginationBtn
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  <ChevronLeft size={14} />
                </PaginationBtn>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
                  return (
                    <PaginationBtn
                      key={p}
                      onClick={() => setPage(p)}
                      active={page === p}
                    >
                      {p}
                    </PaginationBtn>
                  );
                })}
                <PaginationBtn
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  <ChevronRight size={14} />
                </PaginationBtn>
              </div>
            )}
          </>
        )}

        {activeTab === 'logs' && (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display font-bold text-xl text-nex-text">
                Logs de atividade
              </h2>
              <button
                onClick={() => void downloadLogs()}
                className="flex items-center gap-2 px-4 py-2 bg-nex-btn text-white text-sm rounded-lg
                           hover:bg-nex-btn-hover transition-colors font-medium"
              >
                <Download size={14} /> Exportar CSV
              </button>
            </div>

            {logsLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 size={32} className="animate-spin text-nex-btn" />
              </div>
            ) : (
              <div className="bg-white border border-nex-border rounded-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm min-w-[600px]">
                    <thead>
                      <tr className="border-b border-nex-border bg-nex-surface">
                        {['Data/Hora', 'IP', 'Rota', 'Status', 'Evento'].map(
                          (h) => (
                            <th
                              key={h}
                              className="text-left px-4 py-3 text-xs font-mono text-nex-text-muted uppercase tracking-wider"
                            >
                              {h}
                            </th>
                          ),
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {logs.map((log, i) => (
                        <tr
                          key={log.id ?? i}
                          className="border-b border-nex-border last:border-0 hover:bg-nex-surface transition-colors"
                        >
                          <td className="px-4 py-3 font-mono text-xs text-nex-text-muted whitespace-nowrap">
                            {new Date(log.createdAt).toLocaleString('pt-BR')}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-nex-text-muted">
                            {log.ip}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-nex-text">
                            {log.route}
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={log.status} />
                          </td>
                          <td className="px-4 py-3 text-xs text-nex-text">
                            {log.event}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {modalPhoto && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-6"
          onClick={() => setModalPhoto(null)}
        >
          <div
            className="bg-white rounded-2xl p-6 max-w-xs w-full flex flex-col items-center gap-4 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs font-mono text-nex-text-muted uppercase tracking-widest">
              QR Code
            </p>
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="QR Code"
                className="w-48 h-48 rounded-lg"
              />
            ) : (
              <div className="w-48 h-48 flex items-center justify-center">
                <Loader2 size={32} className="animate-spin text-nex-btn" />
              </div>
            )}
            <p className="text-xs text-nex-text-muted text-center font-mono break-all">
              {modalPhoto.qrUrl}
            </p>
            <button
              onClick={() => setModalPhoto(null)}
              className="btn-primary rounded-lg text-sm py-2 flex items-center gap-2 justify-center"
            >
              <X size={14} /> Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
