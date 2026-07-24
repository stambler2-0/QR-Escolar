import React, { useEffect, useState } from 'react';
import { CheckCircle2, LogIn, LogOut, Clock, User, GraduationCap } from 'lucide-react';
import { AttendanceRecord } from '../types';

interface RecentNotificationBarProps {
  lastRecord: AttendanceRecord | null;
  onAutoDismiss: () => void;
}

export const RecentNotificationBar: React.FC<RecentNotificationBarProps> = ({
  lastRecord,
  onAutoDismiss,
}) => {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!lastRecord) return;

    setProgress(100);

    // Progress bar tick down every 20ms over 2000ms
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev <= 0) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1; // 100 steps * 20ms = 2000ms
      });
    }, 20);

    const timer = setTimeout(() => {
      onAutoDismiss();
    }, 2000);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [lastRecord, onAutoDismiss]);

  if (!lastRecord) return null;

  const isEntry = lastRecord.type === 'entry';

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[92%] max-w-4xl bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700/80 overflow-hidden z-50 animate-[slideUp_0.3s_ease-out]">
      {/* Top Countdown Bar */}
      <div className="h-1.5 w-full bg-slate-800">
        <div
          className={`h-full transition-all linear duration-20 ${
            isEntry ? 'bg-emerald-400' : 'bg-amber-400'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="p-4 md:p-5 flex flex-wrap items-center justify-between gap-4">
        {/* Success Icon & Status */}
        <div className="flex items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold shadow-md ${
              isEntry
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
            }`}
          >
            {isEntry ? <LogIn className="w-6 h-6" /> : <LogOut className="w-6 h-6" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md ${
                  isEntry ? 'bg-emerald-500 text-slate-950' : 'bg-amber-500 text-slate-950'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isEntry ? '¡REGISTRO DE ENTRADA EXITOSO!' : '¡REGISTRO DE SALIDA EXITOSO!'}</span>
              </span>
            </div>
            <h4 className="text-lg font-black text-white mt-1 leading-tight flex items-center gap-2">
              <User className="w-4 h-4 text-blue-400" />
              <span>{lastRecord.studentName}</span>
            </h4>
          </div>
        </div>

        {/* Student Code & Career */}
        <div className="flex items-center gap-6 text-sm">
          <div>
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider block">
              Código Carnet
            </span>
            <span className="font-mono font-bold text-blue-300 text-base">
              {lastRecord.studentCode}
            </span>
          </div>

          <div className="hidden sm:block max-w-xs">
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider block flex items-center gap-1">
              <GraduationCap className="w-3 h-3 text-amber-400" />
              <span>Carrera / Programa</span>
            </span>
            <span className="text-slate-200 font-medium text-xs truncate block">
              {lastRecord.career}
            </span>
          </div>

          {/* Time Badge */}
          <div className="bg-slate-800 px-3.5 py-1.5 rounded-xl border border-slate-700 text-right">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block flex items-center gap-1">
              <Clock className="w-3 h-3 text-emerald-400" />
              <span>Hora</span>
            </span>
            <span className="font-mono font-bold text-white text-xs">
              {lastRecord.timestamp.toLocaleTimeString('es-ES', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
