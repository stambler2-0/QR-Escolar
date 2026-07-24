import React, { useState } from 'react';
import { BookOpen, FolderTree, Code2, PlayCircle, AlertTriangle, X, CheckCircle2 } from 'lucide-react';

interface PhaseExplanationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PhaseExplanationModal: React.FC<PhaseExplanationModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'folders' | 'classes' | 'testing' | 'errors'>('overview');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 max-h-[90vh] flex flex-col">
        {/* Modal Top Header */}
        <div className="bg-[#003366] text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-400 text-slate-950 rounded-2xl font-bold">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white leading-tight">
                Documentación Técnica Detallada • FASE 7 (FINAL)
              </h2>
              <p className="text-xs text-blue-200">
                Auditoría de Seguridad, Debouncer Anti-Duplicados 2.0s, CI/CD Pipeline GitHub Actions, AndroidManifest Release & Acta de Entrega
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-xl text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex bg-slate-100 p-2 border-b border-slate-200 gap-1 overflow-x-auto text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'overview' ? 'bg-white text-[#003366] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span>1. Resumen de Fase 7</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('folders')}
            className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'folders' ? 'bg-white text-[#003366] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FolderTree className="w-4 h-4 text-amber-600" />
            <span>2. Capa Seguridad & CI/CD</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('classes')}
            className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'classes' ? 'bg-white text-[#003366] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Code2 className="w-4 h-4 text-emerald-600" />
            <span>3. Sanitización & Debouncer</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('testing')}
            className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'testing' ? 'bg-white text-[#003366] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PlayCircle className="w-4 h-4 text-purple-600" />
            <span>4. Pipeline CI/CD GitHub</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('errors')}
            className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'errors' ? 'bg-white text-[#003366] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>5. Acta de Entrega Final</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto flex-1 text-slate-700 text-sm leading-relaxed">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl">
                <h3 className="font-extrabold text-[#003366] text-base mb-1">
                  ¿Qué se ha implementado en la Fase 7 (Final)?
                </h3>
                <p className="text-xs text-blue-900">
                  En la **Fase 7** se concluyó exitosamente todo el ecosistema de software con la **Auditoría de Seguridad Kiosk**, el **Debouncer de Alto Rendimiento Anti-Duplicados (2.0s)**, el **Pipeline de CI/CD para GitHub Actions**, la **Configuración AndroidManifest Release para Kiosk** y la **Documentación Final de Entrega Institucional (`DOCS_ENTREGA_FINAL.md`)**.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="font-bold text-slate-900 block text-xs mb-1">🛡️ Kiosk Security Audit & Hashes</span>
                  <span className="text-xs text-slate-600">
                    Sanitización de entradas QR Regex `^EST-\d{4}-\d{4}$` y generación de hashes inmutables SHA-256 por cada marcaje.
                  </span>
                </div>
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="font-bold text-slate-900 block text-xs mb-1">⏱️ Performance Debouncer 2.0s</span>
                  <span className="text-xs text-slate-600">
                    Control de tiempo dinámico para ignorar disparos repetidos del láser del escáner en menos de 2000ms.
                  </span>
                </div>
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="font-bold text-slate-900 block text-xs mb-1">⚙️ GitHub Actions CI/CD Pipeline</span>
                  <span className="text-xs text-slate-600">
                    Automatización de analisis estático (`flutter analyze`), tests unitarios/E2E y compilación de APK release arm64-v8a.
                  </span>
                </div>
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="font-bold text-slate-900 block text-xs mb-1">📜 Acta de Entrega DOCS_ENTREGA_FINAL.md</span>
                  <span className="text-xs text-slate-600">
                    Matriz completa de validación de las 7 fases, checklist de control de calidad e instrucciones de despliegue.
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'folders' && (
            <div className="space-y-4">
              <h3 className="font-extrabold text-slate-900 text-base mb-2">Archivos Creados en la Fase 7</h3>
              
              <div className="space-y-3 font-mono text-xs">
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-extrabold text-[#003366] bg-blue-100 px-2 py-0.5 rounded">lib/core/utils/</span>
                    <span className="font-extrabold text-slate-900 font-sans">kiosk_security_audit.dart</span>
                  </div>
                  <p className="font-sans text-slate-600 text-xs">
                    Módulo de sanitización contra caracteres de inyección y cálculo de checksums SHA-256 de seguridad.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-extrabold text-[#003366] bg-blue-100 px-2 py-0.5 rounded">lib/core/utils/</span>
                    <span className="font-extrabold text-slate-900 font-sans">performance_debouncer.dart</span>
                  </div>
                  <p className="font-sans text-slate-600 text-xs">
                    Gestor de tiempo que bloquea re-escaneos accidentales de la misma credencial dentro del período de feedback.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-extrabold text-[#003366] bg-blue-100 px-2 py-0.5 rounded">.github/workflows/</span>
                    <span className="font-extrabold text-slate-900 font-sans">flutter_ci_cd_release.yml</span>
                  </div>
                  <p className="font-sans text-slate-600 text-xs">
                    Workflow YAML de GitHub Actions para compilación automatizada del APK Release en servidores en la nube.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-extrabold text-[#003366] bg-blue-100 px-2 py-0.5 rounded">android/app/src/main/</span>
                    <span className="font-extrabold text-slate-900 font-sans">AndroidManifest.xml & DOCS_ENTREGA_FINAL.md</span>
                  </div>
                  <p className="font-sans text-slate-600 text-xs">
                    Manifiesto Android con permisos Bluetooth/Boot Kiosk y certificado oficial de entrega del sistema de software.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'classes' && (
            <div className="space-y-3">
              <h3 className="font-extrabold text-slate-900 text-base mb-2">Explicación de Sanitización y Debouncer</h3>
              
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="font-extrabold text-[#003366] text-xs">KioskSecurityAudit.sanitizeAndValidateQrInput(String rawInput)</span>
                <p className="text-xs text-slate-600 mt-1">
                  Aplica expresiones regulares de coincidencia exacta y elimina saltos de línea maliciosos antes de permitir la consulta en la base de datos local o en Firestore.
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="font-extrabold text-[#003366] text-xs">PerformanceDebouncer.run(String qrCode, VoidCallback action)</span>
                <p className="text-xs text-slate-600 mt-1">
                  Mantiene un temporizador dinámico de 2000ms. Si el mismo código es leído varias veces por rebotar el láser en la credencial, ignora las lecturas repetidas.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'testing' && (
            <div className="space-y-3">
              <h3 className="font-extrabold text-slate-900 text-base mb-2">Flujo de Integración Continua (CI/CD)</h3>

              <ol className="list-decimal pl-5 space-y-2 text-xs text-slate-700">
                <li>
                  <span className="font-bold text-slate-900">Push a la rama main:</span>
                  <p className="text-slate-600">Dispara automáticamente el workflow en GitHub Actions utilizando contenedores Ubuntu Linux con JDK 17 y Flutter 3.19.x.</p>
                </li>
                <li>
                  <span className="font-bold text-slate-900">Ejecución de Linter y Tests:</span>
                  <p className="text-slate-600">Comprueba que no existan advertencias graves de código (`flutter analyze`) y ejecuta todas las pruebas unitarias y de integración E2E.</p>
                </li>
                <li>
                  <span className="font-bold text-slate-900">Compilación del APK de Producción:</span>
                  <p className="text-slate-600">Genera la versión release firmada `app-arm64-v8a-release.apk` lista para su instalación masiva en las Tablets Kiosk.</p>
                </li>
              </ol>
            </div>
          )}

          {activeTab === 'errors' && (
            <div className="space-y-3">
              <h3 className="font-extrabold text-slate-900 text-base mb-2">Resumen General de las 7 Fases Completadas</h3>

              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl">
                <span className="font-bold text-emerald-900 text-xs block mb-1">🎉 Proyecto Kiosk Asistencia Universitaria - 100% Completado</span>
                <p className="text-xs text-slate-700">
                  Todas las 7 fases solicitadas han sido desarrolladas con arquitectura limpia Flutter, Material Design 3, soporte offline, integración Bluetooth Serial HC-05 (9600 bps), Cloud Firestore y pruebas completas.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Close */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-[#003366] hover:bg-blue-900 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Entendido • Cerrar Guía
          </button>
        </div>
      </div>
    </div>
  );
};
