import React, { useState } from 'react';
import { QrCode, Scan, Sparkles, CheckCircle2, UserCheck, Zap, Laptop, ArrowRight } from 'lucide-react';
import { ScanMode, Student } from '../types';
import { MOCK_STUDENTS } from '../data/mockStudents';

interface QRWaitingAreaProps {
  scanMode: ScanMode;
  onSimulateScan: (student: Student) => void;
  isScanning: boolean;
  students?: Student[];
}

export const QRWaitingArea: React.FC<QRWaitingAreaProps> = ({
  scanMode,
  onSimulateScan,
  isScanning,
  students = MOCK_STUDENTS,
}) => {
  const [customQrInput, setCustomQrInput] = useState('');

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQrInput.trim()) return;

    // Find student by code or name match, or generate a custom student
    const matched = students.find(
      (s) => s.code.toLowerCase() === customQrInput.trim().toLowerCase()
    );

    if (matched) {
      onSimulateScan(matched);
    } else {
      const newStudent: Student = {
        id: Date.now().toString(),
        code: customQrInput.toUpperCase(),
        name: 'Estudiante Registrado',
        career: 'Ingeniería en Sistemas - Semestre Activo',
        avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
        status: 'active',
      };
      onSimulateScan(newStudent);
    }
    setCustomQrInput('');
  };

  const getModeLabel = () => {
    switch (scanMode) {
      case 'entry':
        return { title: 'Modo REGISTRO DE ENTRADA', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
      case 'exit':
        return { title: 'Modo REGISTRO DE SALIDA', color: 'text-amber-700 bg-amber-50 border-amber-200' };
      default:
        return { title: 'Modo LECTURA CONTINUA', color: 'text-blue-700 bg-blue-50 border-blue-200' };
    }
  };

  const modeInfo = getModeLabel();

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-8 flex flex-col items-center justify-center relative overflow-hidden text-center min-h-[380px]">
      {/* Active Mode Banner */}
      <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-bold mb-6 ${modeInfo.color}`}>
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>{modeInfo.title}</span>
      </div>

      {/* Large QR Frame with Scanning Beam */}
      <div className="relative w-56 h-56 md:w-64 md:h-64 mb-6 flex items-center justify-center group">
        {/* Frame Outer Corner Accents */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#003366] rounded-tl-xl" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#003366] rounded-tr-xl" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#003366] rounded-bl-xl" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#003366] rounded-br-xl" />

        {/* Animated Laser Beam */}
        <div className="absolute inset-2 overflow-hidden rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center">
          <div className="absolute w-full h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent shadow-[0_0_15px_#10b981] animate-[bounce_2.5s_infinite]" />
          
          <QrCode className="w-32 h-32 md:w-36 md:h-36 text-slate-700 opacity-80 group-hover:scale-105 transition-transform" />
        </div>

        {/* Floating Scan Icon */}
        <div className="absolute -bottom-3 bg-[#003366] text-white p-2.5 rounded-2xl shadow-lg border border-white flex items-center gap-2 text-xs font-bold">
          <Scan className="w-4 h-4 animate-spin text-amber-400" />
          <span>Lector Láser Activo</span>
        </div>
      </div>

      {/* Main Instructions */}
      <h2 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">
        Esperando Código QR...
      </h2>
      <p className="text-slate-500 text-sm md:text-base max-w-md font-medium mb-6">
        Por favor, escanee el carnet estudiantil debajo del lector de código QR conectado al Arduino / ESP32.
      </p>

      {/* Interactive Simulation Controls (for user testing in preview) */}
      <div className="w-full max-w-2xl bg-slate-50 p-4 rounded-2xl border border-slate-200/80 mt-2">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-600 uppercase tracking-wider">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>Simulador de Escaneo Arduino (Prueba de Campo)</span>
          </div>
          <span className="text-[11px] bg-blue-100 text-[#003366] font-semibold px-2 py-0.5 rounded-md">
            Simulador Integrado
          </span>
        </div>

        {/* Quick Student Selection Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3">
          {students.slice(0, 3).map((student) => (
            <button
              key={student.id}
              type="button"
              disabled={isScanning}
              onClick={() => onSimulateScan(student)}
              className="p-2 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl text-left transition-all flex items-center gap-2.5 cursor-pointer disabled:opacity-50"
            >
              <img
                src={student.avatarUrl}
                alt={student.name}
                className="w-8 h-8 rounded-lg object-cover"
              />
              <div className="overflow-hidden">
                <span className="text-xs font-bold text-slate-800 block truncate">
                  {student.name.split(' ')[0]} {student.name.split(' ')[1]}
                </span>
                <span className="text-[10px] text-slate-400 font-mono block">
                  {student.code}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Custom Code Input Form */}
        <form onSubmit={handleCustomSubmit} className="flex gap-2">
          <input
            type="text"
            value={customQrInput}
            onChange={(e) => setCustomQrInput(e.target.value)}
            placeholder="Ingrese o pegue código QR estudiantil (ej: EST-2026-8942)"
            className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#003366]/20 font-mono"
          />
          <button
            type="submit"
            disabled={isScanning || !customQrInput.trim()}
            className="px-4 py-2 bg-[#003366] hover:bg-blue-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <span>Simular QR</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
