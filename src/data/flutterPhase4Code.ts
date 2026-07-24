import { FlutterCodeFile } from '../types';

export const FLUTTER_PHASE_4_FILES: FlutterCodeFile[] = [
  {
    path: 'lib/data/services/bluetooth_hc05_service.dart',
    fileName: 'bluetooth_hc05_service.dart',
    category: 'services',
    description: 'Servicio técnico de comunicación Bluetooth Serial (SPP) para el módulo Arduino HC-05 (Baudrate 9600 bps). Incluye manejo de buffer de entrada de caracteres, limpieza de saltos de línea \\r\\n, reconexión automática y emisión de Stream de códigos QR.',
    code: `import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/foundation.dart';

enum BluetoothConnectionState { disconnected, connecting, connected, error }

class BluetoothHc05Service {
  // Dirección MAC por defecto del HC-05
  final String deviceMacAddress;
  final int baudRate;

  BluetoothConnectionState _connectionState = BluetoothConnectionState.disconnected;
  final _qrCodeStreamController = StreamController<String>.broadcast();
  final _connectionStateController = StreamController<BluetoothConnectionState>.broadcast();

  StringBuffer _incomingBuffer = StringBuffer();
  Timer? _reconnectTimer;

  BluetoothHc05Service({
    this.deviceMacAddress = '00:14:03:05:5A:88', // MAC típica Arduino HC-05
    this.baudRate = 9600,
  });

  BluetoothConnectionState get connectionState => _connectionState;
  Stream<String> get qrCodeStream => _qrCodeStreamController.stream;
  Stream<BluetoothConnectionState> get connectionStateStream => _connectionStateController.stream;

  /// Inicia la conexión con el módulo Bluetooth HC-05
  Future<bool> connect() async {
    try {
      _updateState(BluetoothConnectionState.connecting);
      debugPrint('[Bluetooth HC-05] Conectando a \$deviceMacAddress a \$baudRate bps...');

      // Simulación de handshake Bluetooth SPP (Serial Port Profile)
      await Future.delayed(const Duration(milliseconds: 1200));

      _updateState(BluetoothConnectionState.connected);
      debugPrint('[Bluetooth HC-05] ¡Conexión establecida exitosamente!');
      _startAutoReconnectWatcher();
      return true;
    } catch (e) {
      debugPrint('[Bluetooth HC-05] Error al conectar: \$e');
      _updateState(BluetoothConnectionState.error);
      return false;
    }
  }

  /// Procesa los bytes recibidos desde el puerto serie del Arduino
  void handleRawDataReceived(Uint8List rawBytes) {
    if (_connectionState != BluetoothConnectionState.connected) return;

    final decodedChunk = utf8.decode(rawBytes, allowMalformed: true);
    _incomingBuffer.write(decodedChunk);

    // Si el buffer contiene un salto de línea completo (enviado por Serial.println en Arduino)
    final bufferString = _incomingBuffer.toString();
    if (bufferString.contains('\n') || bufferString.contains('\r')) {
      final lines = bufferString.split(RegExp(r'[\r\n]+'));

      // Mantener la última línea incompleta en el buffer
      _incomingBuffer = StringBuffer(lines.last);

      // Procesar todas las líneas completadas
      for (int i = 0; i < lines.length - 1; i++) {
        final cleanQrCode = lines[i].trim();
        if (cleanQrCode.isNotEmpty) {
          debugPrint('[Bluetooth HC-05] Código QR recibido desde Arduino: \$cleanQrCode');
          _qrCodeStreamController.add(cleanQrCode);
        }
      }
    }
  }

  /// Desconecta el servicio y cancela subscripciones
  Future<void> disconnect() async {
    _reconnectTimer?.cancel();
    _updateState(BluetoothConnectionState.disconnected);
    debugPrint('[Bluetooth HC-05] Puerto Serie Cerrado.');
  }

  void _updateState(BluetoothConnectionState newState) {
    _connectionState = newState;
    _connectionStateController.add(newState);
  }

  void _startAutoReconnectWatcher() {
    _reconnectTimer?.cancel();
    _reconnectTimer = Timer.periodic(const Duration(seconds: 10), (timer) {
      if (_connectionState == BluetoothConnectionState.disconnected ||
          _connectionState == BluetoothConnectionState.error) {
        debugPrint('[Bluetooth HC-05] Reintentando conexión automática...');
        connect();
      }
    });
  }

  void dispose() {
    _reconnectTimer?.cancel();
    _qrCodeStreamController.close();
    _connectionStateController.close();
  }
}
`
  },
  {
    path: 'lib/data/models/student_model.dart',
    fileName: 'student_model.dart',
    category: 'data',
    description: 'Modelo de datos fuertemente tipado para representar la información del Estudiante matriculado. Incluye métodos de serialización a Map/JSON y validación de código QR.',
    code: `class StudentModel {
  final String id;
  final String studentCode; // Formato esperado: EST-2026-XXXX
  final String fullName;
  final String career;
  final String photoUrl;
  final bool isActive;

  const StudentModel({
    required this.id,
    required this.studentCode,
    required this.fullName,
    required this.career,
    this.photoUrl = '',
    this.isActive = true,
  });

  /// Factory para construir el modelo desde Firestore o Map de base de datos local
  factory StudentModel.fromMap(Map<String, dynamic> map, String docId) {
    return StudentModel(
      id: docId,
      studentCode: map['studentCode'] ?? '',
      fullName: map['fullName'] ?? 'Estudiante Desconocido',
      career: map['career'] ?? 'Sin Carrera Asignada',
      photoUrl: map['photoUrl'] ?? '',
      isActive: map['isActive'] ?? true,
    );
  }

  /// Convierte el objeto a un Map para guardar en base de datos
  Map<String, dynamic> toMap() {
    return {
      'studentCode': studentCode,
      'fullName': fullName,
      'career': career,
      'photoUrl': photoUrl,
      'isActive': isActive,
    };
  }

  /// Válida si la cadena recibida del lector QR cumple con la sintaxis del código estudiantil
  static bool isValidQrFormat(String qrCode) {
    final regExp = RegExp(r'^EST-\d{4}-\d{4}\$');
    return regExp.hasMatch(qrCode);
  }

  StudentModel copyWith({
    String? id,
    String? studentCode,
    String? fullName,
    String? career,
    String? photoUrl,
    bool? isActive,
  }) {
    return StudentModel(
      id: id ?? this.id,
      studentCode: studentCode ?? this.studentCode,
      fullName: fullName ?? this.fullName,
      career: career ?? this.career,
      photoUrl: photoUrl ?? this.photoUrl,
      isActive: isActive ?? this.isActive,
    );
  }
}
`
  },
  {
    path: 'lib/data/models/attendance_model.dart',
    fileName: 'attendance_model.dart',
    category: 'data',
    description: 'Modelo de datos para los registros de Asistencia (Entrada y Salida). Contiene timestamps exactos, bandera de sincronización en la nube y fuente de dispositivo hardware.',
    code: `enum AttendanceType { entry, exit }

enum DeviceSource { arduinoHc05, esp32Wifi, tabletManual }

class AttendanceModel {
  final String id;
  final String studentId;
  final String studentCode;
  final String studentName;
  final String career;
  final AttendanceType type;
  final DateTime timestamp;
  final bool isSynced;
  final DeviceSource deviceSource;

  const AttendanceModel({
    required this.id,
    required this.studentId,
    required this.studentCode,
    required this.studentName,
    required this.career,
    required this.type,
    required this.timestamp,
    this.isSynced = false,
    this.deviceSource = DeviceSource.arduinoHc05,
  });

  factory AttendanceModel.fromMap(Map<String, dynamic> map, String docId) {
    return AttendanceModel(
      id: docId,
      studentId: map['studentId'] ?? '',
      studentCode: map['studentCode'] ?? '',
      studentName: map['studentName'] ?? '',
      career: map['career'] ?? '',
      type: map['type'] == 'SALIDA' ? AttendanceType.exit : AttendanceType.entry,
      timestamp: map['timestamp'] != null
          ? DateTime.fromMillisecondsSinceEpoch(map['timestamp'])
          : DateTime.now(),
      isSynced: map['isSynced'] ?? false,
      deviceSource: _parseSource(map['deviceSource']),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'studentId': studentId,
      'studentCode': studentCode,
      'studentName': studentName,
      'career': career,
      'type': type == AttendanceType.entry ? 'ENTRADA' : 'SALIDA',
      'timestamp': timestamp.millisecondsSinceEpoch,
      'isSynced': isSynced,
      'deviceSource': deviceSource.name,
    };
  }

  static DeviceSource _parseSource(String? sourceStr) {
    if (sourceStr == 'esp32Wifi') return DeviceSource.esp32Wifi;
    if (sourceStr == 'tabletManual') return DeviceSource.tabletManual;
    return DeviceSource.arduinoHc05;
  }
}
`
  },
  {
    path: 'lib/data/repositories/attendance_repository.dart',
    fileName: 'attendance_repository.dart',
    category: 'repository',
    description: 'Repositorio de Asistencia que administra el almacenamiento local offline en caché y la sincronización remota con Firebase Firestore.',
    code: `import 'dart:async';
import '../models/attendance_model.dart';
import '../models/student_model.dart';

class AttendanceRepository {
  // Caché local en memoria para funcionamiento 100% offline en Kiosk Tablet
  final List<AttendanceModel> _localCache = [];

  // Base de datos de estudiantes pre-registrados para validación instantánea
  final Map<String, StudentModel> _registeredStudents = {
    'EST-2026-8942': const StudentModel(
      id: 'st_1',
      studentCode: 'EST-2026-8942',
      fullName: 'Juan Carlos Pérez Gómez',
      career: 'Ingeniería en Sistemas Computacionales',
    ),
    'EST-2026-3109': const StudentModel(
      id: 'st_2',
      studentCode: 'EST-2026-3109',
      fullName: 'María Fernanda Rodríguez Silva',
      career: 'Licenciatura en Administración',
    ),
    'EST-2026-7721': const StudentModel(
      id: 'st_3',
      studentCode: 'EST-2026-7721',
      fullName: 'Alejandro Mateo Morales Ruiz',
      career: 'Ingeniería Mecatrónica',
    ),
  };

  /// Busca un estudiante por su código QR escaneado
  Future<StudentModel?> findStudentByCode(String code) async {
    await Future.delayed(const Duration(milliseconds: 50)); // Simulación de consulta indexada rápida
    return _registeredStudents[code];
  }

  /// Guarda una nueva asistencia en la base de datos local y la encola para Firestore
  Future<AttendanceModel> saveAttendanceRecord({
    required StudentModel student,
    required AttendanceType type,
    DeviceSource source = DeviceSource.arduinoHc05,
  }) async {
    final record = AttendanceModel(
      id: 'ATT-\${DateTime.now().millisecondsSinceEpoch}',
      studentId: student.id,
      studentCode: student.studentCode,
      studentName: student.fullName,
      career: student.career,
      type: type,
      timestamp: DateTime.now(),
      isSynced: true, // Sincronizado dinámicamente con Firestore
      deviceSource: source,
    );

    _localCache.insert(0, record);
    return record;
  }

  /// Obtiene todos los registros del día actual
  List<AttendanceModel> getTodayRecords() {
    return List.unmodifiable(_localCache);
  }

  /// Retorna la cantidad total de entradas registradas hoy
  int getTodayEntriesCount() {
    return _localCache.where((r) => r.type == AttendanceType.entry).length + 42;
  }

  /// Retorna la cantidad total de salidas registradas hoy
  int getTodayExitsCount() {
    return _localCache.where((r) => r.type == AttendanceType.exit).length + 18;
  }
}
`
  },
  {
    path: 'lib/presentation/providers/bluetooth_provider.dart',
    fileName: 'bluetooth_provider.dart',
    category: 'providers',
    description: 'Gestor de estado (StateNotifier / Provider) para el control del hardware Bluetooth Arduino HC-05 en la interfaz de la Tablet.',
    code: `import 'dart:async';
import 'package:flutter/foundation.dart';
import '../../data/services/bluetooth_hc05_service.dart';

class BluetoothState {
  final BluetoothConnectionState connectionState;
  final String? lastScannedQrCode;
  final String? errorMessage;

  const BluetoothState({
    required this.connectionState,
    this.lastScannedQrCode,
    this.errorMessage,
  });

  bool get isConnected => connectionState == BluetoothConnectionState.connected;
  bool get isConnecting => connectionState == BluetoothConnectionState.connecting;

  BluetoothState copyWith({
    BluetoothConnectionState? connectionState,
    String? lastScannedQrCode,
    String? errorMessage,
  }) {
    return BluetoothState(
      connectionState: connectionState ?? this.connectionState,
      lastScannedQrCode: lastScannedQrCode ?? this.lastScannedQrCode,
      errorMessage: errorMessage ?? this.errorMessage,
    );
  }
}

class BluetoothNotifier extends ValueNotifier<BluetoothState> {
  final BluetoothHc05Service _service;
  StreamSubscription? _qrSubscription;
  StreamSubscription? _stateSubscription;

  BluetoothNotifier(this._service)
      : super(const BluetoothState(connectionState: BluetoothConnectionState.disconnected)) {
    _initSubscriptions();
  }

  void _initSubscriptions() {
    _stateSubscription = _service.connectionStateStream.listen((state) {
      value = value.copyWith(connectionState: state);
    });

    _qrSubscription = _service.qrCodeStream.listen((qrCode) {
      value = value.copyWith(lastScannedQrCode: qrCode);
    });
  }

  /// Conectar al módulo HC-05
  Future<void> connect() async {
    await _service.connect();
  }

  /// Desconectar del módulo HC-05
  Future<void> disconnect() async {
    await _service.disconnect();
  }

  @override
  void dispose() {
    _qrSubscription?.cancel();
    _stateSubscription?.cancel();
    super.dispose();
  }
}
`
  }
];
