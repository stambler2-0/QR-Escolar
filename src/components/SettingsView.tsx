import React from 'react';
import { Settings, Cpu, Database, QrCode, Wifi, Bluetooth, Radio } from 'lucide-react';
import { SystemStatus } from '../types';

interface SettingsViewProps {
  status: SystemStatus;
  onToggleStatus: (key: keyof SystemStatus) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ status, onToggleStatus }) => {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
        <div className="p-2.5 bg-blue-50 text-[#003366] rounded-2xl">
          <Settings className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-slate-800">
            Configuración del Sistema de Control de Acceso
          </h2>
          <p className="text-xs text-slate-500">
            Ajustes de comunicación hardware (Arduino Mega / ESP32) y servicios en la nube Firebase.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Arduino / ESP32 Hardware Section */}
        <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <Cpu className="w-5 h-5 text-[#003366]" />
              <h3 className="font-extrabold text-slate-800 text-sm">Módulo Hardware (HC-05 / ESP32)</h3>
            </div>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                status.arduinoConnected
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              {status.arduinoConnected ? 'Conectado' : 'Desconectado'}
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-2 border-b border-slate-200">
              <span className="text-slate-500 font-medium">Protocolo Serie:</span>
              <span className="font-mono font-bold text-slate-800">Bluetooth SPP / USB OTG</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-200">
              <span className="text-slate-500 font-medium">Velocidad Baudrate:</span>
              <span className="font-mono font-bold text-slate-800">9600 bps</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-200">
              <span className="text-slate-500 font-medium">Módulo Escáner Lector:</span>
              <span className="font-mono font-bold text-slate-800">GM66 / RD4500 2D Scanner</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleStatus('arduinoConnected')}
            className="w-full mt-4 py-2.5 px-4 bg-[#003366] hover:bg-blue-900 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <Bluetooth className="w-4 h-4 text-amber-400" />
            <span>{status.arduinoConnected ? 'Reconectar Módulo Arduino' : 'Conectar Arduino HC-05'}</span>
          </button>
        </div>

        {/* Firebase Cloud Section */}
        <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <Database className="w-5 h-5 text-[#003366]" />
              <h3 className="font-extrabold text-slate-800 text-sm">Base de Datos Firebase Firestore</h3>
            </div>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                status.databaseOnline
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {status.databaseOnline ? 'En línea' : 'Modo Offline'}
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-2 border-b border-slate-200">
              <span className="text-slate-500 font-medium">Proyecto Firebase:</span>
              <span className="font-mono font-bold text-slate-800">smart-school-access-db</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-200">
              <span className="text-slate-500 font-medium">Colección Asistencia:</span>
              <span className="font-mono font-bold text-slate-800">attendance_logs</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-200">
              <span className="text-slate-500 font-medium">Persistencia Local:</span>
              <span className="font-mono font-bold text-emerald-700">Habilitada (Cache Offline)</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleStatus('databaseOnline')}
            className="w-full mt-4 py-2.5 px-4 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <Wifi className="w-4 h-4 text-emerald-400" />
            <span>{status.databaseOnline ? 'Simular Modo Offline' : 'Restablecer Conexión Firebase'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
