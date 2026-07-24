import React, { useState, useEffect } from 'react';
import { Shield, Cpu, QrCode, Database, Clock, Calendar, UserPlus, Key, Building2 } from 'lucide-react';
import { SystemStatus, InstitutionConfig, DEFAULT_INSTITUTION_CONFIG } from '../types';

interface TabletHeaderProps {
  status: SystemStatus;
  onToggleStatus: (key: keyof SystemStatus) => void;
  onOpenAdmin?: () => void;
  institutionConfig?: InstitutionConfig;
}

export const TabletHeader: React.FC<TabletHeaderProps> = ({
  status,
  onToggleStatus,
  onOpenAdmin,
  institutionConfig = DEFAULT_INSTITUTION_CONFIG,
}) => {
  const [time, setTime] = useState<Date>(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  };

  return (
    <header className="bg-[#003366] text-white px-6 py-3.5 shadow-md border-b border-blue-900/50 flex flex-wrap items-center justify-between gap-4 select-none">
      {/* Institution Logo & System Name */}
      <div className="flex items-center gap-3.5">
        <div className="w-11 h-11 bg-white/10 rounded-xl p-1.5 border border-white/20 flex items-center justify-center shadow-inner overflow-hidden shrink-0">
          {institutionConfig.logoUrl ? (
            <img
              src={institutionConfig.logoUrl}
              alt={institutionConfig.name}
              className="w-full h-full object-contain rounded-lg"
              onError={(e) => {
                // Fallback to icon if image fails to load
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          ) : (
            <Shield className="w-7 h-7 text-amber-400" />
          )}
        </div>
        <div>
          <h1 className="text-lg font-extrabold tracking-tight text-white leading-tight flex items-center gap-2">
            <span>{institutionConfig.name || 'Instituto Smart Access'}</span>
          </h1>
          <p className="text-xs text-blue-200 font-medium tracking-wide">
            {institutionConfig.subtitle || 'Control de Acceso mediante Código QR • Android Tablet Kiosk Mode'}
          </p>
        </div>
      </div>

      {/* Hardware & Database Status Indicators */}
      <div className="flex items-center gap-2.5 bg-blue-950/60 p-1.5 px-3 rounded-2xl border border-blue-800/60">
        <button
          type="button"
          onClick={() => onToggleStatus('arduinoConnected')}
          title="Haz clic para simular conexión Arduino/ESP32"
          className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            status.arduinoConnected
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
              : 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>Arduino HC-05</span>
          <span className={`w-2 h-2 rounded-full ${status.arduinoConnected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
        </button>

        <button
          type="button"
          onClick={() => onToggleStatus('qrScannerConnected')}
          title="Haz clic para simular estado de Escáner QR"
          className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            status.qrScannerConnected
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
              : 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
          }`}
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>Escáner QR</span>
          <span className={`w-2 h-2 rounded-full ${status.qrScannerConnected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
        </button>

        <button
          type="button"
          onClick={() => onToggleStatus('databaseOnline')}
          title="Haz clic para simular estado de Firebase"
          className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            status.databaseOnline
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
              : 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>Firebase DB</span>
          <span className={`w-2 h-2 rounded-full ${status.databaseOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
        </button>
      </div>

      {/* Date & Live Clock + Small Admin Mode Button */}
      <div className="flex items-center gap-3 text-right">
        <div className="hidden md:flex flex-col items-end">
          <div className="flex items-center gap-1.5 text-xs text-blue-200 font-medium capitalize">
            <Calendar className="w-3.5 h-3.5 text-amber-300" />
            <span>{formatDate(time)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm font-bold text-white tracking-wider">
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>{formatTime(time)}</span>
          </div>
        </div>

        {/* Small Admin Button in Top Right Corner */}
        {onOpenAdmin && (
          <button
            type="button"
            onClick={onOpenAdmin}
            title="Modo Administrador (Agregar Alumnos & Importar/Exportar Excel)"
            className="px-2.5 py-1.5 bg-amber-400/20 hover:bg-amber-400/35 text-amber-300 hover:text-white border border-amber-400/40 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-xs hover:scale-105 active:scale-95"
          >
            <Key className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>Admin</span>
          </button>
        )}
      </div>
    </header>
  );
};
