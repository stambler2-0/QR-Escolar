export type ScanMode = 'entry' | 'exit' | 'history' | 'settings';
export type TabletViewScreen = 'splash' | 'home' | 'history' | 'settings';

export interface InstitutionConfig {
  name: string;
  subtitle: string;
  logoUrl?: string;
  shieldColor?: string;
}

export const DEFAULT_INSTITUTION_CONFIG: InstitutionConfig = {
  name: 'Instituto Tecnológico Smart Access',
  subtitle: 'Control de Asistencia Estudiantil mediante Código QR',
  logoUrl: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&q=80&w=200',
  shieldColor: '#003366',
};

export interface Student {
  id: string;
  code: string;
  name: string;
  career: string;
  avatarUrl: string;
  status: 'active' | 'suspended';
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  studentCode: string;
  career: string;
  type: 'entry' | 'exit';
  timestamp: Date;
  syncedToFirebase: boolean;
  deviceSource: 'Arduino_HC05' | 'ESP32_WiFi' | 'Web_Simulator';
}

export interface SystemStatus {
  arduinoConnected: boolean;
  qrScannerConnected: boolean;
  databaseOnline: boolean;
}

export interface FlutterCodeFile {
  path: string;
  fileName: string;
  category: 'core' | 'theme' | 'widgets' | 'screens' | 'main' | 'navigation' | 'data' | 'services' | 'repository' | 'providers' | 'firebase' | 'sync' | 'testing' | 'integration' | 'docs' | 'audit' | 'cicd' | 'release' | 'manual';
  description: string;
  code: string;
}
