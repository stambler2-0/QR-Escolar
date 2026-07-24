import React, { useState } from 'react';
import { History, Search, ArrowDownRight, ArrowUpRight, CheckCircle, RefreshCw } from 'lucide-react';
import { AttendanceRecord } from '../types';

interface HistoryViewProps {
  records: AttendanceRecord[];
  onClearHistory: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ records, onClearHistory }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'entry' | 'exit'>('all');

  const filteredRecords = records.filter((rec) => {
    const matchesSearch =
      rec.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.studentCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.career.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterType === 'all' || rec.type === filterType;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
      {/* Header & Search Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800 flex items-center gap-2">
            <History className="w-5 h-5 text-[#003366]" />
            <span>Historial de Registros de Acceso</span>
          </h2>
          <p className="text-xs text-slate-500">
            Mostrando accesos escaneados vía Arduino / ESP32 o Simulador de campo.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nombre o código..."
              className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#003366]/20 w-64"
            />
          </div>

          {/* Type Filter Buttons */}
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterType === 'all' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
              }`}
            >
              Todos ({records.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType('entry')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterType === 'entry' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500'
              }`}
            >
              Entradas
            </button>
            <button
              type="button"
              onClick={() => setFilterType('exit')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterType === 'exit' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-500'
              }`}
            >
              Salidas
            </button>
          </div>
        </div>
      </div>

      {/* Table Records */}
      {filteredRecords.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
          <History className="w-12 h-12 text-slate-300 mx-auto mb-2" />
          <p className="text-slate-600 font-bold text-sm">No hay registros coincidentes</p>
          <p className="text-xs text-slate-400 mt-1">
            Realice un escaneo en la pantalla principal para registrar entradas o salidas.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                <th className="p-3.5 rounded-tl-xl">Tipo</th>
                <th className="p-3.5">Estudiante</th>
                <th className="p-3.5">Código Carnet</th>
                <th className="p-3.5">Carrera</th>
                <th className="p-3.5">Hora</th>
                <th className="p-3.5 text-center">Estado Firebase</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-extrabold text-[11px] ${
                        rec.type === 'entry'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {rec.type === 'entry' ? (
                        <>
                          <ArrowDownRight className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Entrada</span>
                        </>
                      ) : (
                        <>
                          <ArrowUpRight className="w-3.5 h-3.5 text-amber-600" />
                          <span>Salida</span>
                        </>
                      )}
                    </span>
                  </td>
                  <td className="p-3.5 font-extrabold text-slate-800 text-sm">
                    {rec.studentName}
                  </td>
                  <td className="p-3.5 font-mono text-blue-700 font-bold">
                    {rec.studentCode}
                  </td>
                  <td className="p-3.5 text-slate-600 max-w-xs truncate">
                    {rec.career}
                  </td>
                  <td className="p-3.5 font-mono text-slate-700 font-semibold">
                    {rec.timestamp.toLocaleTimeString('es-ES', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </td>
                  <td className="p-3.5 text-center">
                    <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                      <CheckCircle className="w-3 h-3 text-emerald-600" />
                      <span>Sincronizado</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
