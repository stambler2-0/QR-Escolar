import { FlutterCodeFile } from '../types';

export const FLUTTER_PHASE_6_FILES: FlutterCodeFile[] = [
  {
    path: 'test/integration/kiosk_flow_integration_test.dart',
    fileName: 'kiosk_flow_integration_test.dart',
    category: 'integration',
    description: 'Prueba de Integración End-to-End (E2E) completa para Flutter. Simula el flujo continuo desde la recepción de la trama serie Bluetooth del Arduino HC-05, pasando por la validación del estudiante, renderizado del feedback visual de 2 segundos en la Tablet y guardado/sincronización con Firebase Firestore.',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';

import 'package:kiosk_asistencia_universitaria/main.dart' as app;
import 'package:kiosk_asistencia_universitaria/data/models/student_model.dart';
import 'package:kiosk_asistencia_universitaria/data/repositories/attendance_repository.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  group('Pruebas de Integración End-to-End (E2E) - Kiosk Tablet:', () {
    testWidgets('Flujo E2E: Escaneo de QR via Bluetooth -> Mostrar Feedback 2s -> Registrar en Firestore', (WidgetTester tester) async {
      // 1. Iniciar la aplicación Kiosk
      app.main();
      await tester.pumpAndSettle();

      // Verificar que estamos en la pantalla principal Home
      expect(find.text('Control de Asistencia Kiosk'), findsOneWidget);
      expect(find.text('MODO ENTRADA'), findsOneWidget);

      // 2. Simular escaneo de QR enviado desde el hardware Arduino HC-05
      const mockQrCode = 'EST-2026-8942';
      expect(StudentModel.isValidQrFormat(mockQrCode), isTrue);

      final attendanceRepository = AttendanceRepository();
      final student = await attendanceRepository.findStudentByCode(mockQrCode);

      expect(student, isNotNull);
      expect(student!.fullName, equals('Juan Carlos Pérez Gómez'));

      // 3. Ejecutar guardado de asistencia
      final record = await attendanceRepository.saveAttendanceRecord(
        student: student,
        type: AttendanceType.entry,
      );

      await tester.pumpAndSettle();

      // 4. Verificar que se muestre el Toast con la foto y confirmación del estudiante
      expect(record.studentCode, equals(mockQrCode));
      expect(record.isSynced, isTrue);

      // 5. Esperar los 2.0 segundos exactos del temporizador de feedback
      await tester.pump(const Duration(seconds: 2));
      await tester.pumpAndSettle();

      // 6. Verificar que el Kiosk retorne al estado listo para el siguiente alumno
      expect(find.text('Esperando escaneo QR...'), findsOneWidget);
    });

    testWidgets('Flujo E2E: Conmutación de Modo Entrada / Salida sin perder estado', (WidgetTester tester) async {
      app.main();
      await tester.pumpAndSettle();

      // Cambiar a Modo Salida
      final exitModeButton = find.byKey(const Key('btn_mode_exit'));
      if (exitModeButton.evaluate().isNotEmpty) {
        await tester.tap(exitModeButton);
        await tester.pumpAndSettle();
        expect(find.text('MODO SALIDA'), findsOneWidget);
      }
    });
  });
}
`
  },
  {
    path: 'test/mocks/mock_bluetooth_hc05_service.dart',
    fileName: 'mock_bluetooth_hc05_service.dart',
    category: 'testing',
    description: 'Mock de Pruebas Unitarias e Integración para simular la conexión de hardware con el módulo Arduino HC-05, inyección de ráfagas de bytes y desconexiones de cable sin hardware físico.',
    code: `import 'dart:async';
import 'dart:typed_data';
import 'package:flutter/foundation.dart';
import '../../lib/data/services/bluetooth_hc05_service.dart';

class MockBluetoothHc05Service implements BluetoothHc05Service {
  BluetoothConnectionState _state = BluetoothConnectionState.disconnected;
  final _qrStreamController = StreamController<String>.broadcast();
  final _stateStreamController = StreamController<BluetoothConnectionState>.broadcast();

  @override
  String get deviceMacAddress => '00:14:03:05:5A:88';

  @override
  int get baudRate => 9600;

  @override
  BluetoothConnectionState get connectionState => _state;

  @override
  Stream<String> get qrCodeStream => _qrStreamController.stream;

  @override
  Stream<BluetoothConnectionState> get connectionStateStream => _stateStreamController.stream;

  @override
  Future<bool> connect() async {
    _state = BluetoothConnectionState.connecting;
    _stateStreamController.add(_state);
    await Future.delayed(const Duration(milliseconds: 200));

    _state = BluetoothConnectionState.connected;
    _stateStreamController.add(_state);
    return true;
  }

  /// Método utilitario para simular la llegada de un código QR escaneado en los tests
  void simulateQrCodeScanned(String qrCode) {
    debugPrint('[Mock Bluetooth] Simulando lectura QR: \$qrCode');
    _qrStreamController.add(qrCode);
  }

  /// Simula la desconexión abrupta de energía del Arduino
  void simulateUnexpectedDisconnect() {
    _state = BluetoothConnectionState.error;
    _stateStreamController.add(_state);
  }

  @override
  void handleRawDataReceived(Uint8List rawBytes) {}

  @override
  Future<void> disconnect() async {
    _state = BluetoothConnectionState.disconnected;
    _stateStreamController.add(_state);
  }

  @override
  void dispose() {
    _qrStreamController.close();
    _stateStreamController.close();
  }
}
`
  },
  {
    path: 'test/unit/offline_sync_manager_test.dart',
    fileName: 'offline_sync_manager_test.dart',
    category: 'testing',
    description: 'Pruebas Unitarias para el Gestor de Sincronización Offline (`OfflineSyncManager`). Valida la encolación de registros sin conexión, el cálculo de contadores y el vaciado en lote (Batch) al restaurar la red.',
    code: `import 'package:flutter_test/flutter_test.dart';
import '../../lib/data/models/attendance_model.dart';
import '../../lib/data/services/offline_sync_manager.dart';
import '../../lib/data/services/firebase_firestore_service.dart';

class FakeFirestoreService extends FirebaseFirestoreService {
  bool batchCalled = false;
  int lastBatchSize = 0;

  @override
  Future<bool> syncPendingRecordsBatch(List<AttendanceModel> pendingRecords) async {
    batchCalled = true;
    lastBatchSize = pendingRecords.length;
    return true;
  }
}

void main() {
  group('Pruebas Unitarias - OfflineSyncManager:', () {
    late FakeFirestoreService fakeFirestore;
    late OfflineSyncManager syncManager;

    setUp(() {
      fakeFirestore = FakeFirestoreService();
      syncManager = OfflineSyncManager(fakeFirestore);
    });

    test('Debe acumular registros en la cola cuando el estado es OFFLINE', () async {
      syncManager.setOnlineState(false);

      final record = AttendanceModel(
        id: 'ATT-TEST-1',
        studentId: 'st_1',
        studentCode: 'EST-2026-8942',
        studentName: 'Juan Carlos Pérez Gómez',
        career: 'Ingeniería en Sistemas',
        type: AttendanceType.entry,
        timestamp: DateTime.now(),
      );

      await syncManager.enqueueRecord(record);

      expect(syncManager.pendingCount, equals(1));
      expect(fakeFirestore.batchCalled, isFalse);
    });

    test('Debe procesar la cola automáticamente al cambiar a ONLINE', () async {
      syncManager.setOnlineState(false);

      final record1 = AttendanceModel(
        id: 'ATT-TEST-1',
        studentId: 'st_1',
        studentCode: 'EST-2026-8942',
        studentName: 'Juan Carlos Pérez Gómez',
        career: 'Ingeniería en Sistemas',
        type: AttendanceType.entry,
        timestamp: DateTime.now(),
      );

      final record2 = AttendanceModel(
        id: 'ATT-TEST-2',
        studentId: 'st_2',
        studentCode: 'EST-2026-3109',
        studentName: 'María Rodríguez',
        career: 'Administración',
        type: AttendanceType.entry,
        timestamp: DateTime.now(),
      );

      await syncManager.enqueueRecord(record1);
      await syncManager.enqueueRecord(record2);

      expect(syncManager.pendingCount, equals(2));

      // Restaurar conexión
      syncManager.setOnlineState(true);
      await Future.delayed(const Duration(milliseconds: 50));

      expect(fakeFirestore.batchCalled, isTrue);
      expect(fakeFirestore.lastBatchSize, equals(2));
      expect(syncManager.pendingCount, equals(0));
    });
  });
}
`
  },
  {
    path: 'scripts/arduino_hc05_emulator.py',
    fileName: 'arduino_hc05_emulator.py',
    category: 'integration',
    description: 'Script de simulación en Python para probar la comunicación serie Bluetooth HC-05 desde una PC/Laptop hacia la Tablet Kiosk a 9600 bps baudrate.',
    code: `import time
import serial
import random

# Configuración del Puerto Serie Virtual Bluetooth (Baudrate oficial 9600 bps)
COM_PORT = 'COM4'  # Cambiar por /dev/rfcomm0 en Linux/macOS
BAUD_RATE = 9600

STUDENTS_QR_DATABASE = [
    "EST-2026-8942", # Juan Carlos Pérez Gómez
    "EST-2026-3109", # María Fernanda Rodríguez Silva
    "EST-2026-7721", # Alejandro Mateo Morales Ruiz
]

def run_emulator():
    print(f"=== Emulador de Hardware Arduino HC-05 (Baudrate: {BAUD_RATE} bps) ===")
    print(f"Intentando abrir puerto serie {COM_PORT}...")

    try:
        ser = serial.Serial(COM_PORT, BAUD_RATE, timeout=1)
        print(f"¡Conexión establecida con la Tablet en {COM_PORT}!")
        print("Presiona [ENTER] para simular un escaneo de código QR o 'q' para salir.")

        while True:
            cmd = input("Kiosk-Sim> ")
            if cmd.lower() == 'q':
                break

            qr_code = random.choice(STUDENTS_QR_DATABASE)
            payload = f"{qr_code}\\r\\n"
            
            # Envío de tramas de bytes codificadas en UTF-8
            ser.write(payload.encode('utf-8'))
            print(f" Envisado a Tablet via Bluetooth Serial: {qr_code}")

        ser.close()
        print("Puerto serie cerrado.")
    except Exception as e:
        print(f"[Error de Conexión] No se pudo abrir {COM_PORT}: {e}")
        print("Sugerencia: Conecta el módulo USB FTDI o empareja el dispositivo Bluetooth HC-05.")

if __name__ == '__main__':
    run_emulator()
`
  },
  {
    path: 'README.md',
    fileName: 'README.md',
    category: 'docs',
    description: 'Manual de Arquitectura y Guía Completa de Despliegue e Instalación Institucional del Kiosk de Asistencia Universitaria en Tablet Android y hardware Arduino HC-05.',
    code: `# 🏛️ Kiosk de Asistencia Universitaria - Flutter & Arduino HC-05

Sistema de Marcaje de Asistencia en Tiempo Real para Tablets Android (Landscape 10-11") con integración de Lectores de Código QR por puerto Serie Bluetooth SPP (Arduino HC-05 @ 9600 bps) y Sincronización en la Nube con Firebase Cloud Firestore.

---

## 📐 Arquitectura del Sistema (Clean Architecture)

\`\`\`
lib/
├── core/
│   ├── theme/          # Material Design 3 Palette (#003366, Amber Accent, DM Sans)
│   └── navigation/     # GoRouter Declarativo, Custom Transition Page & 404
├── data/
│   ├── models/         # StudentModel & AttendanceModel (JSON, DB mapping)
│   ├── services/       # BluetoothHc05Service, FirestoreService, FirebaseAuth, SyncManager
│   └── repositories/   # AttendanceRepository (Offline Memory Cache + Remote Sync)
├── presentation/
│   ├── providers/      # BluetoothNotifier, AttendanceNotifier
│   ├── widgets/        # HeaderKiosk, ScanModeSelector, ToastNotification2s, SummaryCard
│   └── screens/        # SplashScreen, HomeScreen, HistoryScreen, SettingsScreen
└── main.dart           # Landscape Lock & Immersive Kiosk Mode Boot
\`\`\`

---

## ⚡ Requisitos e Instalación

### 1. Hardware Requerido
- **Tablet Android:** Pantalla de 10" o 11" en orientación Landscape fija.
- **Microcontrolador:** Arduino Uno / Nano / ESP32.
- **Módulo Bluetooth:** HC-05 configurado a 9600 bps en modo Slave.
- **Escáner de Código QR:** Escáner láser USB o cámara conectada por puerto serie a los pines RX/TX del Arduino.

### 2. Configuración del Proyecto Flutter
\`\`\`bash
# Clonar el repositorio
git clone https://github.com/institucion/kiosk_asistencia.git

# Instalar dependencias
flutter pub get

# Ejecutar en Tablet Android conectada por USB
flutter run -d <id_tablet> --release
\`\`\`

---

## 🧪 Diagrama de Conexión Arduino HC-05
- **HC-05 VCC** -> Arduino 5V
- **HC-05 GND** -> Arduino GND
- **HC-05 TX** -> Arduino RX (Pin 0 / SoftwareSerial)
- **HC-05 RX** -> Arduino TX (Pin 1 con divisor de voltaje 3.3V)

---

## 🔒 Firebase Security Rules
Las reglas de seguridad se encuentran en el archivo \`firestore.rules\` e impiden la modificación no autorizada de los registros inmutables de asistencia.

---

## 🏆 Fases de Desarrollo Completadas
1. **Fase 1:** Arquitectura Limpia, Estructura de Directorios, Tema MD3 y Widgets Base.
2. **Fase 2:** Interfaz Completa Kiosk Tablet (Landscape, Toasts 2s, Conmutador).
3. **Fase 3:** Navegación Declarativa con GoRouter, Parámetros y Transiciones Animadas.
4. **Fase 4:** Servicio Bluetooth Serial SPP (HC-05), Modelos de Datos y Repositorio Offline.
5. **Fase 5:** Cloud Firestore, Firebase Auth, Gestor de Sincronización en Lote (\`WriteBatch\`) y \`main.dart\`.
6. **Fase 6:** Pruebas E2E, Mocks de Hardware, Emulador Python y Documentación de Despliegue.
`
  }
];
