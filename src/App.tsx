import React, { useState, useEffect } from 'react';
import { TabletHeader } from './components/TabletHeader';
import { DashboardCards } from './components/DashboardCards';
import { CounterBadges } from './components/CounterBadges';
import { QRWaitingArea } from './components/QRWaitingArea';
import { RecentNotificationBar } from './components/RecentNotificationBar';
import { HistoryView } from './components/HistoryView';
import { SettingsView } from './components/SettingsView';
import { FlutterCodeViewer } from './components/FlutterCodeViewer';
import { PhaseExplanationModal } from './components/PhaseExplanationModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { ScanMode, Student, AttendanceRecord, SystemStatus, InstitutionConfig, DEFAULT_INSTITUTION_CONFIG } from './types';
import { MOCK_STUDENTS } from './data/mockStudents';
import { BookOpen, Layers, Monitor, Code, ShieldCheck, Sparkles, Cloud } from 'lucide-react';
import {
  subscribeStudents,
  subscribeAttendance,
  subscribeInstitutionConfig,
  updateInstitutionConfigInFirestore,
  addStudentToFirestore,
  saveStudentsBatchToFirestore,
  deleteStudentFromFirestore,
  addAttendanceRecordToFirestore,
} from './lib/firebaseService';

export default function App() {
  const [scanMode, setScanMode] = useState<ScanMode>('entry');
  const [activeTab, setActiveTab] = useState<'tablet_ui' | 'flutter_code'>('tablet_ui');
  const [isDocumentationOpen, setIsDocumentationOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Institution Config State (synced with Firebase)
  const [institutionConfig, setInstitutionConfig] = useState<InstitutionConfig>(DEFAULT_INSTITUTION_CONFIG);

  // Dynamic Students List State (synced with Firebase)
  const [students, setStudents] = useState<Student[]>(MOCK_STUDENTS);

  // Attendance Records State (synced with Firebase)
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);

  // Real-time Cloud Firestore Subscriptions
  useEffect(() => {
    const unsubStudents = subscribeStudents((cloudStudents) => {
      setStudents(cloudStudents);
    });

    const unsubAttendance = subscribeAttendance((cloudRecords) => {
      setAttendanceRecords(cloudRecords);
    });

    const unsubConfig = subscribeInstitutionConfig((cloudConfig) => {
      setInstitutionConfig(cloudConfig);
    });

    return () => {
      unsubStudents();
      unsubAttendance();
      unsubConfig();
    };
  }, []);

  const handleUpdateInstitutionConfig = async (newConfig: InstitutionConfig) => {
    setInstitutionConfig(newConfig);
    await updateInstitutionConfigInFirestore(newConfig);
  };

  const handleAddStudent = (newStudent: Student) => {
    setStudents((prev) => [newStudent, ...prev]);
    addStudentToFirestore(newStudent);
  };

  const handleImportStudents = (importedList: Student[]) => {
    setStudents((prev) => {
      const existingCodes = new Set(prev.map((s) => s.code.toLowerCase()));
      const uniqueNew = importedList.filter((s) => !existingCodes.has(s.code.toLowerCase()));
      saveStudentsBatchToFirestore(uniqueNew);
      return [...uniqueNew, ...prev];
    });
  };

  const handleDeleteStudent = (studentId: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
    deleteStudentFromFirestore(studentId);
  };

  const handleResetStudents = () => {
    setStudents(MOCK_STUDENTS);
    saveStudentsBatchToFirestore(MOCK_STUDENTS);
  };

  // System Hardware Status
  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    arduinoConnected: true,
    qrScannerConnected: true,
    databaseOnline: true,
  });

  // Last Scanned Record (for 2-second notification bar)
  const [lastScannedRecord, setLastScannedRecord] = useState<AttendanceRecord | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const toggleStatus = (key: keyof SystemStatus) => {
    setSystemStatus((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Trigger QR Scan Handler
  const handleSimulateScan = (student: Student) => {
    if (isScanning) return;

    setIsScanning(true);

    const recordType = scanMode === 'exit' ? 'exit' : 'entry';

    const newRecord: AttendanceRecord = {
      id: `rec-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      studentCode: student.code,
      career: student.career,
      type: recordType,
      timestamp: new Date(),
      syncedToFirebase: systemStatus.databaseOnline,
      deviceSource: 'Arduino_HC05',
    };

    // Add to local state & persist to Firebase Cloud Firestore
    setAttendanceRecords((prev) => [newRecord, ...prev]);
    if (systemStatus.databaseOnline) {
      addAttendanceRecordToFirestore(newRecord);
    }

    // Show 2-second notification bar
    setLastScannedRecord(newRecord);

    setTimeout(() => {
      setIsScanning(false);
    }, 500);
  };

  const entriesCount = attendanceRecords.filter((r) => r.type === 'entry').length;
  const exitsCount = attendanceRecords.filter((r) => r.type === 'exit').length;

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 flex flex-col antialiased selection:bg-[#003366] selection:text-white">
      {/* Kiosk Mode Device Frame Wrapper */}
      <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 py-3 flex-1 flex flex-col">
        {/* Top Control Bar (Web Preview Control Bar) */}
        <div className="bg-slate-900 text-white rounded-2xl px-5 py-2.5 mb-3 flex flex-wrap items-center justify-between gap-3 shadow-md border border-slate-800">
          <div className="flex items-center gap-3">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
            </span>
            <div>
              <span className="text-xs font-black text-white uppercase tracking-wider block">
                FASE 7 COMPLETADA: Auditoría Seguridad, Debouncer 2s, CI/CD Pipeline & Android Release APK
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                Simulador interactivo Tablet Android (10–11 Pulgadas, Orientación Landscape)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle Tabs */}
            <button
              type="button"
              onClick={() => setActiveTab('tablet_ui')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'tablet_ui'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Monitor className="w-4 h-4" />
              <span>Vista Tablet en Vivo</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('flutter_code')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'flutter_code'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Code className="w-4 h-4" />
              <span>Código Flutter (Dart)</span>
            </button>

            <button
              type="button"
              onClick={() => setIsDocumentationOpen(true)}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-blue-200" />
              <span>Doc Técnica</span>
            </button>
          </div>
        </div>

        {/* Main Tablet Container (Simulating 10-11 inch Tablet) */}
        <div className="bg-slate-200 p-2 sm:p-3 rounded-[32px] border-4 border-slate-300 shadow-2xl flex-1 flex flex-col overflow-hidden">
          <div className="bg-slate-50 rounded-[24px] border border-slate-300 flex-1 flex flex-col overflow-hidden shadow-inner">
            {/* Tablet Header */}
            <TabletHeader
              status={systemStatus}
              onToggleStatus={toggleStatus}
              onOpenAdmin={() => setIsAdminOpen(true)}
              institutionConfig={institutionConfig}
            />

            {/* Content Area */}
            <main className="p-4 sm:p-6 flex-1 flex flex-col overflow-y-auto">
              {activeTab === 'tablet_ui' ? (
                <>
                  {/* Dashboard Top Section: Navigation Cards + Counters */}
                  <div className="flex flex-col lg:flex-row items-stretch justify-between gap-4 mb-4">
                    <div className="flex-1">
                      <DashboardCards activeMode={scanMode} onSelectMode={setScanMode} />
                    </div>
                    <div className="shrink-0 flex items-start justify-end">
                      <CounterBadges entriesCount={entriesCount} exitsCount={exitsCount} />
                    </div>
                  </div>

                  {/* Main Center Display based on Active Mode */}
                  <div className="flex-1">
                    {scanMode === 'history' ? (
                      <HistoryView
                        records={attendanceRecords}
                        onClearHistory={() => setAttendanceRecords([])}
                      />
                    ) : scanMode === 'settings' ? (
                      <SettingsView status={systemStatus} onToggleStatus={toggleStatus} />
                    ) : (
                      <QRWaitingArea
                        scanMode={scanMode}
                        onSimulateScan={handleSimulateScan}
                        isScanning={isScanning}
                        students={students}
                      />
                    )}
                  </div>
                </>
              ) : (
                <FlutterCodeViewer />
              )}
            </main>
          </div>
        </div>
      </div>

      {/* 2-Second Notification Toast Bar */}
      <RecentNotificationBar
        lastRecord={lastScannedRecord}
        onAutoDismiss={() => setLastScannedRecord(null)}
      />

      {/* Technical Explanation Modal */}
      <PhaseExplanationModal
        isOpen={isDocumentationOpen}
        onClose={() => setIsDocumentationOpen(false)}
      />

      {/* Admin Panel Modal (Excel Import/Export & Student Entry & Institution Customization) */}
      <AdminPanelModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        students={students}
        onAddStudent={handleAddStudent}
        onImportStudents={handleImportStudents}
        onDeleteStudent={handleDeleteStudent}
        onResetStudents={handleResetStudents}
        institutionConfig={institutionConfig}
        onUpdateInstitutionConfig={handleUpdateInstitutionConfig}
      />
    </div>
  );
}
