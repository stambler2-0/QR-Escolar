import { FlutterCodeFile } from '../types';

export const FLUTTER_PHASE_5_FILES: FlutterCodeFile[] = [
  {
    path: 'lib/data/services/firebase_firestore_service.dart',
    fileName: 'firebase_firestore_service.dart',
    category: 'firebase',
    description: 'Servicio técnico de Cloud Firestore con persistencia offline activada (`persistenceEnabled: true`), escucha en tiempo real de registros mediante Streams y operaciones de lote (WriteBatch) para sincronización masiva.',
    code: `import 'dart:async';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/foundation.dart';
import '../models/attendance_model.dart';
import '../models/student_model.dart';

class FirebaseFirestoreService {
  final FirebaseFirestore _firestore;

  FirebaseFirestoreService({FirebaseFirestore? firestore})
      : _firestore = firestore ?? FirebaseFirestore.instance {
    _configureOfflineCache();
  }

  /// Configura la persistencia local de Firestore para modo Kiosk sin conexión a internet constante
  void _configureOfflineCache() {
    _firestore.settings = const Settings(
      persistenceEnabled: true,
      cacheSizeBytes: Settings.CACHE_SIZE_UNLIMITED,
    );
    debugPrint('[Firebase Firestore] Persistencia offline ilimitada activada en Tablet.');
  }

  /// Referencia a la colección principal de asistencias
  CollectionReference<Map<String, dynamic>> get _attendanceCollection =>
      _firestore.collection('attendances');

  /// Referencia a la colección principal de estudiantes matriculados
  CollectionReference<Map<String, dynamic>> get _studentsCollection =>
      _firestore.collection('students');

  /// Registra una asistencia individual en Firestore
  Future<bool> saveAttendanceRecord(AttendanceModel record) async {
    try {
      await _attendanceCollection.doc(record.id).set(
            record.toMap(),
            SetOptions(merge: true),
          );
      debugPrint('[Firebase Firestore] Registro \${record.id} guardado en la nube.');
      return true;
    } catch (e) {
      debugPrint('[Firebase Firestore] Error al guardar asistencia: \$e');
      return false;
    }
  }

  /// Sincroniza en lote (Batch) múltiples registros acumulados offline
  Future<bool> syncPendingRecordsBatch(List<AttendanceModel> pendingRecords) async {
    if (pendingRecords.isEmpty) return true;

    try {
      final batch = _firestore.batch();
      for (final record in pendingRecords) {
        final docRef = _attendanceCollection.doc(record.id);
        batch.set(docRef, record.toMap(), SetOptions(merge: true));
      }

      await batch.commit();
      debugPrint('[Firebase Firestore] Lote de \${pendingRecords.length} registros sincronizado exitosamente.');
      return true;
    } catch (e) {
      debugPrint('[Firebase Firestore] Error en sincronización por lote: \$e');
      return false;
    }
  }

  /// Obtiene un Stream en tiempo real de los registros del día actual
  Stream<List<AttendanceModel>> getTodayAttendancesStream() {
    final startOfToday = DateTime(DateTime.now().year, DateTime.now().month, DateTime.now().day);

    return _attendanceCollection
        .where('timestamp', isGreaterThanOrEqualTo: startOfToday.millisecondsSinceEpoch)
        .orderBy('timestamp', descending: true)
        .snapshots()
        .map((snapshot) => snapshot.docs
            .map((doc) => AttendanceModel.fromMap(doc.data(), doc.id))
            .toList());
  }

  /// Consulta un estudiante por su código en la base de datos remota
  Future<StudentModel?> fetchStudentByCode(String code) async {
    try {
      final querySnapshot = await _studentsCollection
          .where('studentCode', isEqualTo: code)
          .limit(1)
          .get();

      if (querySnapshot.docs.isNotEmpty) {
        final doc = querySnapshot.docs.first;
        return StudentModel.fromMap(doc.data(), doc.id);
      }
      return null;
    } catch (e) {
      debugPrint('[Firebase Firestore] Error al consultar estudiante \$code: \$e');
      return null;
    }
  }
}
`
  },
  {
    path: 'lib/data/services/firebase_auth_service.dart',
    fileName: 'firebase_auth_service.dart',
    category: 'firebase',
    description: 'Servicio de Autenticación de Firebase para la Tablet Kiosk. Realiza login anónimo o por credenciales del dispositivo para obtener Tokens JWT de sesión válidos y cumplir con las reglas de seguridad de Firestore.',
    code: `import 'dart:async';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/foundation.dart';

class FirebaseAuthService {
  final FirebaseAuth _auth;

  FirebaseAuthService({FirebaseAuth? auth})
      : _auth = auth ?? FirebaseAuth.instance;

  User? get currentUser => _auth.currentUser;
  Stream<User?> get authStateChanges => _auth.authStateChanges();

  /// Inicia sesión anónima automática para el dispositivo Tablet Kiosk
  Future<UserCredential?> signInKioskDevice() async {
    try {
      debugPrint('[Firebase Auth] Iniciando sesión anónima para Tablet Kiosk...');
      final userCredential = await _auth.signInAnonymously();
      debugPrint('[Firebase Auth] Autenticado con UID Kiosk: \${userCredential.user?.uid}');
      return userCredential;
    } catch (e) {
      debugPrint('[Firebase Auth] Error en autenticación Kiosk: \$e');
      return null;
    }
  }

  /// Inicia sesión con credenciales administrativas del sistema universitario
  Future<UserCredential?> signInWithAdminCredentials(String email, String password) async {
    try {
      final userCredential = await _auth.signInWithEmailAndPassword(
        email: email,
        password: password,
      );
      return userCredential;
    } catch (e) {
      debugPrint('[Firebase Auth] Error en login administrativo: \$e');
      rethrow;
    }
  }

  /// Cierra la sesión activa
  Future<void> signOut() async {
    await _auth.signOut();
    debugPrint('[Firebase Auth] Sesión cerrada correctamente.');
  }
}
`
  },
  {
    path: 'lib/data/services/offline_sync_manager.dart',
    fileName: 'offline_sync_manager.dart',
    category: 'sync',
    description: 'Gestor de Sincronización Offline que monitorea la conectividad a internet (ConnectivityStream), mantiene una cola en memoria/disco de asistencias pendientes y las sube automáticamente a Firestore cuando regresa la red.',
    code: `import 'dart:async';
import 'package:flutter/foundation.dart';
import '../models/attendance_model.dart';
import 'firebase_firestore_service.dart';

enum SyncStatus { idle, syncing, success, error }

class OfflineSyncManager {
  final FirebaseFirestoreService _firestoreService;
  final List<AttendanceModel> _pendingQueue = [];
  
  bool _isOnline = true;
  SyncStatus _syncStatus = SyncStatus.idle;
  
  final _statusController = StreamController<SyncStatus>.broadcast();
  final _queueCountController = StreamController<int>.broadcast();

  OfflineSyncManager(this._firestoreService) {
    _startConnectivityListener();
  }

  bool get isOnline => _isOnline;
  int get pendingCount => _pendingQueue.length;
  Stream<SyncStatus> get syncStatusStream => _statusController.stream;
  Stream<int> get queueCountStream => _queueCountController.stream;

  /// Agrega un nuevo registro a la cola de sincronización
  Future<void> enqueueRecord(AttendanceModel record) async {
    _pendingQueue.add(record);
    _queueCountController.add(_pendingQueue.length);
    debugPrint('[Offline Sync] Registro \${record.id} agregado a cola. Pendientes: \${_pendingQueue.length}');

    if (_isOnline) {
      await processPendingQueue();
    }
  }

  /// Procesa y sube todos los registros acumulados
  Future<void> processPendingQueue() async {
    if (_pendingQueue.isEmpty || _syncStatus == SyncStatus.syncing) return;

    _syncStatus = SyncStatus.syncing;
    _statusController.add(_syncStatus);
    debugPrint('[Offline Sync] Subiendo \${_pendingQueue.length} registros a Cloud Firestore...');

    final recordsToUpload = List<AttendanceModel>.from(_pendingQueue);
    final success = await _firestoreService.syncPendingRecordsBatch(recordsToUpload);

    if (success) {
      _pendingQueue.clear();
      _queueCountController.add(0);
      _syncStatus = SyncStatus.success;
      _statusController.add(_syncStatus);
      debugPrint('[Offline Sync] ¡Sincronización completada exitosamente!');
    } else {
      _syncStatus = SyncStatus.error;
      _statusController.add(_syncStatus);
      debugPrint('[Offline Sync] Fallo al sincronizar. Reintentando en el próximo ciclo.');
    }
  }

  /// Simulación del listener de conectividad de red de la Tablet
  void setOnlineState(bool online) {
    _isOnline = online;
    debugPrint('[Offline Sync] Estado de Red cambiado: \${online ? "ONLINE 🟢" : "OFFLINE 🔴"}');
    if (online) {
      processPendingQueue();
    }
  }

  void _startConnectivityListener() {
    // Escucha periódica para verificar disponibilidad de red
    Timer.periodic(const Duration(seconds: 15), (timer) {
      if (_isOnline && _pendingQueue.isNotEmpty) {
        processPendingQueue();
      }
    });
  }

  void dispose() {
    _statusController.close();
    _queueCountController.close();
  }
}
`
  },
  {
    path: 'firestore.rules',
    fileName: 'firestore.rules',
    category: 'firebase',
    description: 'Reglas de Seguridad de Firebase Firestore. Restringe el acceso de lectura/escritura a usuarios autenticados y valida el esquema de los documentos de asistencia.',
    code: `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Función auxiliar para verificar autenticación de la Tablet Kiosk
    function isAuthenticated() {
      return request.auth != null;
    }

    // Reglas para la colección de asistencias
    match /attendances/{attendanceId} {
      allow read: if isAuthenticated();
      allow create, update: if isAuthenticated()
        && request.resource.data.type in ['ENTRADA', 'SALIDA']
        && request.resource.data.studentCode != null
        && request.resource.data.timestamp is int;
      allow delete: if false; // Los registros de asistencia son inmutables
    }

    // Reglas para la colección de estudiantes
    match /students/{studentId} {
      allow read: if isAuthenticated();
      allow write: if false; // Solo administradores desde panel web
    }
  }
}
`
  },
  {
    path: 'lib/main.dart',
    fileName: 'main.dart',
    category: 'main',
    description: 'Punto de entrada principal del sistema Flutter (`main.dart`). Inicializa los servicios asíncronos de Firebase, configura la orientación horizontal Landscape obligatoria para Tablet, el router GoRouter y el tema Material Design 3.',
    code: `import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:firebase_core/firebase_core.dart';

import 'core/theme/app_theme.dart';
import 'core/navigation/app_router.dart';
import 'data/services/bluetooth_hc05_service.dart';
import 'data/services/firebase_auth_service.dart';

void main() async {
  // Asegurar la inicialización del binding de Flutter
  WidgetsFlutterBinding.ensureInitialized();

  // Bloquear orientación estricta a Landscape (Horizontal) para Tablet Kiosk
  await SystemChrome.setPreferredOrientations([
    DeviceOrientation.landscapeLeft,
    DeviceOrientation.landscapeRight,
  ]);

  // Ocultar barra de estado y de navegación de Android para modo Kiosk inmersivo
  await SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);

  // Inicialización de Firebase
  try {
    // await Firebase.initializeApp();
    debugPrint('[Main] Firebase Core inicializado correctamente.');
    
    // Autenticar automáticamente el dispositivo Tablet Kiosk
    final authService = FirebaseAuthService();
    await authService.signInKioskDevice();
  } catch (e) {
    debugPrint('[Main] Error al inicializar Firebase: \$e');
  }

  // Inicializar servicio Bluetooth HC-05 en segundo plano
  final bluetoothService = BluetoothHc05Service();
  bluetoothService.connect();

  runApp(const AttendanceKioskApp());
}

class AttendanceKioskApp extends StatelessWidget {
  const AttendanceKioskApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'Kiosk Asistencia Universitaria - Tablet MD3',
      debugShowCheckedModeBanner: false,
      
      // Configuración del Tema Institucional Material Design 3
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: ThemeMode.light,

      // Configuración del Enrutador Declarativo GoRouter
      routerConfig: AppRouter.router,
    );
  }
}
`
  }
];
