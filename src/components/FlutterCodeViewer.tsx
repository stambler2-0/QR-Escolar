import React, { useState } from 'react';
import { Folder, FileCode, Copy, Check, ChevronRight, Terminal, Layers } from 'lucide-react';
import { FLUTTER_PHASE_1_FILES } from '../data/flutterPhase1Code';
import { FLUTTER_PHASE_2_FILES } from '../data/flutterPhase2Code';
import { FLUTTER_PHASE_3_FILES } from '../data/flutterPhase3Code';
import { FLUTTER_PHASE_4_FILES } from '../data/flutterPhase4Code';
import { FLUTTER_PHASE_5_FILES } from '../data/flutterPhase5Code';
import { FLUTTER_PHASE_6_FILES } from '../data/flutterPhase6Code';
import { FLUTTER_PHASE_7_FILES } from '../data/flutterPhase7Code';

export const FlutterCodeViewer: React.FC = () => {
  const [selectedPhase, setSelectedPhase] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(7);
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const getFilesList = () => {
    switch (selectedPhase) {
      case 1:
        return FLUTTER_PHASE_1_FILES;
      case 2:
        return FLUTTER_PHASE_2_FILES;
      case 3:
        return FLUTTER_PHASE_3_FILES;
      case 4:
        return FLUTTER_PHASE_4_FILES;
      case 5:
        return FLUTTER_PHASE_5_FILES;
      case 6:
        return FLUTTER_PHASE_6_FILES;
      case 7:
        return FLUTTER_PHASE_7_FILES;
    }
  };

  const activeFilesList = getFilesList();
  const selectedFile = activeFilesList[selectedFileIndex] || activeFilesList[0];

  const handleCopy = () => {
    if (!selectedFile) return;
    navigator.clipboard.writeText(selectedFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 text-slate-100 rounded-3xl border border-slate-800 shadow-xl overflow-hidden mt-4">
      {/* Top Banner & Phase Switcher */}
      <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
              <span>Código Fuente Flutter Generado • FASE {selectedPhase}</span>
              <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-mono px-2 py-0.5 rounded-full border border-emerald-500/30">
                {selectedPhase === 7 ? 'Security Audit, CI/CD & Production Release' : selectedPhase === 6 ? 'E2E Testing, Emulators & Docs' : selectedPhase === 5 ? 'Firebase Firestore & Sync Engine' : selectedPhase === 4 ? 'Arduino HC-05 & Data Layer' : 'MD3 Tablet Architecture'}
              </span>
            </h3>
            <p className="text-xs text-slate-400 font-medium">
              {selectedPhase === 1
                ? 'Estructura de Carpetas, Arquitectura Limpia, Tema y Widgets Reutilizables.'
                : selectedPhase === 2
                ? 'Interfaz Tablet Completa: Splash, Home, Historial, Configuración y Toasts.'
                : selectedPhase === 3
                ? 'Navegación Declarativa GoRouter, Rutas, Transiciones Animadas y Guards.'
                : selectedPhase === 4
                ? 'Servicio Bluetooth Serial SPP (Arduino HC-05), Modelos de Datos y Repositorio.'
                : selectedPhase === 5
                ? 'Firebase Cloud Firestore, Auth, Gestor de Sincronización Offline y main.dart.'
                : selectedPhase === 6
                ? 'Pruebas E2E, Mocks de Hardware, Script Emulador Python y Manual README.md.'
                : 'Auditoría de Seguridad, Debouncer, CI/CD Pipeline, AndroidManifest y Entrega Final.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Phase Switcher Buttons */}
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-bold overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                setSelectedPhase(1);
                setSelectedFileIndex(0);
              }}
              className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedPhase === 1 ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              F1
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedPhase(2);
                setSelectedFileIndex(0);
              }}
              className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedPhase === 2 ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              F2
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedPhase(3);
                setSelectedFileIndex(0);
              }}
              className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedPhase === 3 ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              F3
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedPhase(4);
                setSelectedFileIndex(0);
              }}
              className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedPhase === 4 ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              F4
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedPhase(5);
                setSelectedFileIndex(0);
              }}
              className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedPhase === 5 ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              F5
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedPhase(6);
                setSelectedFileIndex(0);
              }}
              className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedPhase === 6 ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              F6
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedPhase(7);
                setSelectedFileIndex(0);
              }}
              className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedPhase === 7 ? 'bg-amber-500 text-slate-950 shadow-sm font-extrabold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Fase 7 (Actual)
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? '¡Copiado!' : 'Copiar Archivo'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 min-h-96">
        {/* Left Sidebar: File Tree */}
        <div className="md:col-span-4 bg-slate-950/60 p-4 border-r border-slate-800/80">
          <div className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-3 px-2 flex items-center gap-1.5">
            <Folder className="w-3.5 h-3.5 text-amber-400" />
            <span>Archivos de la Fase {selectedPhase} ({activeFilesList.length})</span>
          </div>

          <div className="space-y-1">
            {activeFilesList.map((file, idx) => {
              const isSelected = idx === selectedFileIndex;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedFileIndex(idx)}
                  className={`w-full text-left p-2.5 rounded-xl text-xs font-mono transition-all flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40 font-bold'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <FileCode className={`w-4 h-4 shrink-0 ${isSelected ? 'text-amber-400' : 'text-slate-500'}`} />
                    <span className="truncate">{file.path}</span>
                  </div>
                  <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'opacity-100' : 'opacity-0'}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Code Display */}
        <div className="md:col-span-8 p-4 bg-slate-900 flex flex-col justify-between overflow-x-auto">
          {selectedFile && (
            <div>
              {/* File Info Header */}
              <div className="mb-3 pb-2 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono text-xs text-amber-400 font-bold">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span>{selectedFile.path}</span>
                </div>
                <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded-md">
                  Dart / Flutter MD3
                </span>
              </div>

              <p className="text-xs text-slate-300 mb-3 bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
                <span className="font-bold text-blue-400">Descripción: </span>
                {selectedFile.description}
              </p>

              {/* Code Output */}
              <pre className="font-mono text-xs text-slate-200 bg-slate-950 p-4 rounded-2xl border border-slate-800/80 overflow-x-auto max-h-[380px] leading-relaxed select-text">
                <code>{selectedFile.code}</code>
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
