import React, { useState, useEffect } from 'react';
import {
  X,
  UserPlus,
  FileSpreadsheet,
  Download,
  Upload,
  UserCheck,
  Search,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Sparkles,
  Database,
  Building2,
  Shield,
  Save,
  Image as ImageIcon,
  ChevronDown,
  ChevronUp,
  Settings,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Student, InstitutionConfig, DEFAULT_INSTITUTION_CONFIG } from '../types';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
  onAddStudent: (newStudent: Student) => void;
  onImportStudents: (importedStudents: Student[]) => void;
  onDeleteStudent: (studentId: string) => void;
  onResetStudents: () => void;
  institutionConfig: InstitutionConfig;
  onUpdateInstitutionConfig: (newConfig: InstitutionConfig) => void;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  isOpen,
  onClose,
  students,
  onAddStudent,
  onImportStudents,
  onDeleteStudent,
  onResetStudents,
  institutionConfig,
  onUpdateInstitutionConfig,
}) => {
  // Add single student form state
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [career, setCareer] = useState('');

  // Institution config state
  const [instName, setInstName] = useState(institutionConfig.name || DEFAULT_INSTITUTION_CONFIG.name);
  const [instSubtitle, setInstSubtitle] = useState(institutionConfig.subtitle || DEFAULT_INSTITUTION_CONFIG.subtitle);
  const [instLogoUrl, setInstLogoUrl] = useState(institutionConfig.logoUrl || DEFAULT_INSTITUTION_CONFIG.logoUrl);

  // Sync state when props change
  useEffect(() => {
    if (institutionConfig) {
      setInstName(institutionConfig.name || DEFAULT_INSTITUTION_CONFIG.name);
      setInstSubtitle(institutionConfig.subtitle || DEFAULT_INSTITUTION_CONFIG.subtitle);
      setInstLogoUrl(institutionConfig.logoUrl || DEFAULT_INSTITUTION_CONFIG.logoUrl || '');
    }
  }, [institutionConfig]);

  // UI state
  const [searchTerm, setSearchTerm] = useState('');
  const [isInstitutionConfigOpen, setIsInstitutionConfigOpen] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  if (!isOpen) return null;

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3500);
  };

  const handleSaveInstitutionConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instName.trim()) {
      showToast('Ingresa el nombre del instituto u organización', 'error');
      return;
    }

    const updated: InstitutionConfig = {
      name: instName.trim(),
      subtitle: instSubtitle.trim() || 'Control de Acceso mediante Código QR',
      logoUrl: instLogoUrl.trim(),
    };

    try {
      await onUpdateInstitutionConfig(updated);
      showToast('¡Configuración e insignia de la institución guardadas con éxito!');
    } catch (err) {
      console.error(err);
      showToast('Ocurrió un error al guardar la configuración', 'error');
    }
  };

  // Upload local shield/logo image with auto-resizing canvas compression to prevent Firestore payload size errors
  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Por favor selecciona un archivo de imagen válido', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Create canvas to resize image to max 256x256
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 256;
        const MAX_HEIGHT = 256;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          // Compress as PNG or WebP
          const compressedDataUrl = canvas.toDataURL('image/png', 0.85);
          setInstLogoUrl(compressedDataUrl);
          showToast('Imagen del escudo procesada y optimizada correctamente');
        }
      };
      img.onerror = () => {
        showToast('Error al leer la imagen seleccionada', 'error');
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Submit single student form
  const handleSingleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim() || !career.trim()) {
      showToast('Por favor completa todos los campos del estudiante', 'error');
      return;
    }

    const formattedCode = code.trim().toUpperCase().startsWith('EST-')
      ? code.trim().toUpperCase()
      : `EST-2026-${code.trim().toUpperCase()}`;

    // Check duplicate code
    if (students.some((s) => s.code.toLowerCase() === formattedCode.toLowerCase())) {
      showToast(`El código ${formattedCode} ya se encuentra registrado`, 'error');
      return;
    }

    const newStudent: Student = {
      id: `std-${Date.now()}`,
      name: name.trim(),
      code: formattedCode,
      career: career.trim(),
      avatarUrl: `https://images.unsplash.com/photo-${1534528741775 + Math.floor(Math.random() * 10000)}?auto=format&fit=crop&q=80&w=200`,
      status: 'active',
    };

    onAddStudent(newStudent);
    setName('');
    setCode('');
    setCareer('');
    showToast(`¡Estudiante ${newStudent.name} agregado exitosamente!`);
  };

  // Export current student list to Excel (.xlsx)
  const handleExportExcel = () => {
    try {
      const exportData = students.map((s, index) => ({
        Nro: index + 1,
        'Código Estudiantil': s.code,
        'Nombre Completo': s.name,
        'Carrera / Programa': s.career,
        Estado: s.status === 'active' ? 'Activo' : 'Suspendido',
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      
      // Auto-fit column widths
      worksheet['!cols'] = [
        { wch: 6 },
        { wch: 18 },
        { wch: 32 },
        { wch: 45 },
        { wch: 12 },
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Alumnos Kiosk');

      XLSX.writeFile(workbook, `Alumnos_Registrados_Kiosk_${new Date().toISOString().split('T')[0]}.xlsx`);
      showToast('¡Archivo Excel de alumnos generado y descargado con éxito!');
    } catch (err) {
      console.error(err);
      showToast('Error al exportar archivo Excel', 'error');
    }
  };

  // Download Excel sample template
  const handleDownloadTemplate = () => {
    try {
      const templateData = [
        {
          'Código Estudiantil': 'EST-2026-9901',
          'Nombre Completo': 'Carlos Eduardo Mendoza',
          'Carrera / Programa': 'Ingeniería Industrial - 3º Semestre',
        },
        {
          'Código Estudiantil': 'EST-2026-9902',
          'Nombre Completo': 'Ana Lucía Fernández',
          'Carrera / Programa': 'Derecho y Ciencias Políticas - 5º Semestre',
        },
      ];

      const worksheet = XLSX.utils.json_to_sheet(templateData);
      worksheet['!cols'] = [{ wch: 20 }, { wch: 30 }, { wch: 40 }];
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Plantilla Alumnos');
      XLSX.writeFile(workbook, 'Plantilla_Importar_Alumnos_Kiosk.xlsx');
      showToast('Plantilla Excel de prueba descargada');
    } catch (err) {
      console.error(err);
      showToast('Error al descargar plantilla', 'error');
    }
  };

  // Import Excel file handler (.xlsx, .xls, .csv)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Parse raw rows as objects
        const rawJson: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

        if (!rawJson || rawJson.length === 0) {
          showToast('El archivo Excel está vacío o no contiene filas válidas', 'error');
          return;
        }

        const newStudentsList: Student[] = [];

        rawJson.forEach((row, idx) => {
          // Flexible key mapping for headers (Código / Code, Nombre / Name, Carrera / Career)
          const codeVal = row['Código Estudiantil'] || row['Codigo'] || row['Código'] || row['code'] || row['CODE'] || `EST-2026-${8000 + idx}`;
          const nameVal = row['Nombre Completo'] || row['Nombre'] || row['name'] || row['NAME'] || '';
          const careerVal = row['Carrera / Programa'] || row['Carrera'] || row['career'] || row['CAREER'] || 'Estudiante Universitario';

          if (nameVal.trim()) {
            newStudentsList.push({
              id: `import-${Date.now()}-${idx}`,
              code: String(codeVal).trim().toUpperCase(),
              name: String(nameVal).trim(),
              career: String(careerVal).trim(),
              avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
              status: 'active',
            });
          }
        });

        if (newStudentsList.length === 0) {
          showToast('No se encontraron registros de estudiantes válidos en el archivo', 'error');
          return;
        }

        onImportStudents(newStudentsList);
        showToast(`¡Se han importado ${newStudentsList.length} alumnos desde el archivo Excel!`);
        
        // Reset file input
        e.target.value = '';
      } catch (err) {
        console.error(err);
        showToast('Error al leer el archivo Excel. Asegúrate que sea un archivo .xlsx válido', 'error');
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.career.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn select-none">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="bg-[#003366] text-white px-6 py-4 flex items-center justify-between border-b border-blue-900/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center">
              <UserPlus className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight text-white flex items-center gap-2">
                <span>Modo Administrador • Gestión de Alumnos</span>
                <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                  Acceso Restringido
                </span>
              </h2>
              <p className="text-xs text-blue-200">
                Agrega estudiantes individualmente o importa/exporta masivamente mediante archivos Excel (.xlsx / .csv)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-blue-200 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Alert Notification Toast */}
        {notification && (
          <div
            className={`px-6 py-3 text-xs font-bold flex items-center gap-2 transition-all shrink-0 ${
              notification.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-b border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-b border-rose-200'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
        )}

        {/* Modal Body Content */}
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto flex-1">
          {/* Section 1: Single Student Input Form Bar */}
          <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <UserPlus className="w-4 h-4 text-[#003366]" />
              <h3 className="font-extrabold text-slate-800 text-sm">
                Barra de Registro Individual de Estudiante
              </h3>
            </div>

            <form onSubmit={handleSingleStudentSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Nombre Completo *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Carlos Eduardo Mendoza"
                    className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#003366]/20"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Código QR / Carnet *
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Ej. EST-2026-9012"
                    className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#003366]/20 uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Carrera y Semestre *
                  </label>
                  <input
                    type="text"
                    value={career}
                    onChange={(e) => setCareer(e.target.value)}
                    placeholder="Ej. Ingeniería Industrial - 3º Semestre"
                    className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#003366]/20"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#003366] hover:bg-blue-900 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 text-amber-400" />
                  <span>Agregar Estudiante al Sistema</span>
                </button>
              </div>
            </form>
          </div>

          {/* Section 2: Excel Import / Export Management Bar */}
          <div className="bg-emerald-950/5 border border-emerald-200 rounded-2xl p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-emerald-700" />
                <div>
                  <h3 className="font-extrabold text-slate-800 text-sm">
                    Gestión de Alumnos mediante Archivos Excel (.xlsx / .csv)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Importa planillas masivas o descarga la lista completa de alumnos actualmente cargados.
                  </p>
                </div>
              </div>

              {/* Excel Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span>Plantilla Excel</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportExcel}
                  className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
                  <span>Exportar Lista Excel (.xlsx)</span>
                </button>

                {/* Import Excel Button */}
                <label className="px-3.5 py-1.5 bg-[#003366] hover:bg-blue-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm">
                  <Upload className="w-4 h-4 text-amber-400" />
                  <span>Cargar Archivo Excel</span>
                  <input
                    type="file"
                    accept=".xlsx, .xls, .csv"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Section 3: Registered Students Table & Search */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
            <div className="bg-slate-50 p-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-slate-600" />
                <span className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">
                  Alumnos Registrados en el Sistema ({students.length})
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* Search Bar */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar por nombre, código o carrera..."
                    className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#003366]/20 w-56 sm:w-64"
                  />
                </div>

                <button
                  type="button"
                  onClick={onResetStudents}
                  title="Restaurar lista por defecto"
                  className="px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-800 border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Restaurar
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="max-h-60 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200 sticky top-0">
                  <tr>
                    <th className="p-3">Alumno</th>
                    <th className="p-3">Código QR</th>
                    <th className="p-3">Carrera / Programa</th>
                    <th className="p-3 text-center">Estado</th>
                    <th className="p-3 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-slate-400 font-medium">
                        No se encontraron alumnos con el criterio de búsqueda.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student) => (
                      <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={student.avatarUrl}
                              alt={student.name}
                              className="w-7 h-7 rounded-full object-cover border border-slate-200 shrink-0"
                            />
                            <span className="font-bold text-slate-900">{student.name}</span>
                          </div>
                        </td>
                        <td className="p-3 font-mono font-bold text-[#003366]">
                          {student.code}
                        </td>
                        <td className="p-3 text-slate-600 truncate max-w-[220px]">
                          {student.career}
                        </td>
                        <td className="p-3 text-center">
                          <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full text-[10px]">
                            Activo
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteStudent(student.id)}
                            title="Eliminar alumno"
                            className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 4: Personalización de la Institución (Ubicado abajo de todo y desplegable) */}
          <div className="border border-blue-200/90 rounded-2xl overflow-hidden bg-gradient-to-r from-blue-900/5 via-indigo-900/5 to-slate-50 shadow-xs transition-all">
            {/* Clickable Header Bar */}
            <button
              type="button"
              onClick={() => setIsInstitutionConfigOpen(!isInstitutionConfigOpen)}
              className="w-full p-4 flex items-center justify-between text-left hover:bg-blue-900/10 transition-colors cursor-pointer select-none"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#003366] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Building2 className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-slate-900 text-sm">
                      Configuración del Instituto (Nombre de Cabecera y Escudo / Logo)
                    </h3>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-100 text-[#003366]">
                      {isInstitutionConfigOpen ? 'Toca para ocultar' : 'Toca para abrir'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Cambia el nombre del instituto, subtítulo y la imagen del escudo que aparecen en el inicio de la app.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-slate-600 shrink-0">
                <span className="text-xs font-bold text-[#003366] hidden sm:inline">
                  {isInstitutionConfigOpen ? 'Ocultar' : 'Configurar'}
                </span>
                {isInstitutionConfigOpen ? (
                  <ChevronUp className="w-5 h-5 text-[#003366]" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-[#003366]" />
                )}
              </div>
            </button>

            {/* Expandable Form Body */}
            {isInstitutionConfigOpen && (
              <div className="p-4 sm:p-5 border-t border-blue-200/60 bg-white/95 space-y-4">
                <form onSubmit={handleSaveInstitutionConfig} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                    {/* Inputs area */}
                    <div className="md:col-span-8 space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                          Nombre del Instituto / Universidad / Colegio *
                        </label>
                        <input
                          type="text"
                          value={instName}
                          onChange={(e) => setInstName(e.target.value)}
                          placeholder="Ej. Instituto Tecnológico Superior San Ignacio"
                          className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-extrabold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#003366]/30"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                          Subtítulo o Lema de la Pantalla de Inicio
                        </label>
                        <input
                          type="text"
                          value={instSubtitle}
                          onChange={(e) => setInstSubtitle(e.target.value)}
                          placeholder="Ej. Control de Acceso mediante Código QR • Sistema Kiosk"
                          className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#003366]/30"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                          URL del Escudo o Logo Oficial
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="url"
                            value={instLogoUrl}
                            onChange={(e) => setInstLogoUrl(e.target.value)}
                            placeholder="https://.../escudo_instituto.png"
                            className="flex-1 px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#003366]/30"
                          />

                          {/* File upload button for logo image */}
                          <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0">
                            <Upload className="w-3.5 h-3.5 text-slate-600" />
                            <span>Subir Imagen</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleLogoFileUpload}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>

                      {/* Preset Escudos */}
                      <div>
                        <span className="block text-[10px] font-bold text-slate-500 uppercase mb-1.5">
                          Escudos Preestablecidos de Muestra (Haz clic para aplicar):
                        </span>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setInstLogoUrl('https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&q=80&w=200')}
                            className="px-2.5 py-1 bg-white hover:bg-blue-50 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Shield className="w-3 h-3 text-amber-500" />
                            <span>Escudo Dorado</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setInstLogoUrl('https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=200')}
                            className="px-2.5 py-1 bg-white hover:bg-blue-50 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Shield className="w-3 h-3 text-blue-600" />
                            <span>Escudo Académico</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setInstLogoUrl('https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80&w=200')}
                            className="px-2.5 py-1 bg-white hover:bg-blue-50 border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Shield className="w-3 h-3 text-emerald-600" />
                            <span>Escudo Universitario</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Logo Preview Box */}
                    <div className="md:col-span-4 flex flex-col items-center justify-center p-3 bg-white border border-slate-200 rounded-2xl shadow-xs self-stretch text-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase mb-2">
                        Vista Previa del Escudo / Logo
                      </span>
                      <div className="w-20 h-20 bg-[#003366] rounded-2xl p-2 border border-blue-900/40 flex items-center justify-center shadow-md overflow-hidden mb-2">
                        {instLogoUrl ? (
                          <img
                            src={instLogoUrl}
                            alt="Escudo Instituto"
                            className="w-full h-full object-contain rounded-xl"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <Shield className="w-10 h-10 text-amber-400" />
                        )}
                      </div>
                      <span className="text-xs font-extrabold text-slate-800 line-clamp-1">
                        {instName || 'Nombre del Instituto'}
                      </span>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="flex justify-end pt-2 border-t border-slate-200/80">
                    <button
                      type="submit"
                      className="px-5 py-2 bg-[#003366] hover:bg-blue-900 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                    >
                      <Save className="w-4 h-4 text-amber-400" />
                      <span>Guardar Nombre y Escudo en el Inicio</span>
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span>Sistema Kiosk de Control de Asistencia • Módulo Admin v1.0</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition-colors cursor-pointer"
          >
            Cerrar Panel
          </button>
        </div>
      </div>
    </div>
  );
};
