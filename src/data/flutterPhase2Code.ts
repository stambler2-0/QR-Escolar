import { FlutterCodeFile } from '../types';

export const FLUTTER_PHASE_2_FILES: FlutterCodeFile[] = [
  {
    path: 'lib/presentation/screens/splash_screen.dart',
    fileName: 'splash_screen.dart',
    category: 'screens',
    description: 'Pantalla Splash de inicio institucional con logo animado, estado de carga del sistema y redirección automática a Home.',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_constants.dart';
import 'home_tablet_screen.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> {
  String _loadingMessage = 'Inicializando módulos del sistema...';

  @override
  void initState() {
    super.initState();
    _startSystemInit();
  }

  Future<void> _startSystemInit() async {
    await Future.delayed(const Duration(milliseconds: 800));
    if (!mounted) return;
    setState(() => _loadingMessage = 'Comprobando conexión Bluetooth Arduino HC-05...');

    await Future.delayed(const Duration(milliseconds: 900));
    if (!mounted) return;
    setState(() => _loadingMessage = 'Conectando con servicio Firebase Firestore...');

    await Future.delayed(const Duration(milliseconds: 900));
    if (!mounted) return;

    // Transición suave hacia la pantalla principal (Home Tablet)
    Navigator.of(context).pushReplacement(
      PageRouteBuilder(
        pageBuilder: (_, __, ___) => const HomeTabletScreen(),
        transitionsBuilder: (_, animation, __, child) {
          return FadeTransition(opacity: animation, child: child);
        },
        transitionDuration: const Duration(milliseconds: 600),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.primaryBlueDark,
      body: Stack(
        children: [
          // Fondo geométrico decorativo
          Positioned(
            top: -100,
            right: -100,
            child: Container(
              width: 400,
              height: 400,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: AppColors.primaryBlueLight.withOpacity(0.15),
              ),
            ),
          ),
          
          Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                // Logo Institucional Animado
                Container(
                  padding: const EdgeInsets.all(24),
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.1),
                    shape: BoxShape.circle,
                    border: Border.all(color: Colors.white24, width: 2),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withOpacity(0.2),
                        blurRadius: 20,
                        spreadRadius: 5,
                      ),
                    ],
                  ),
                  child: const Icon(
                    Icons.shield_outlined,
                    size: 80,
                    color: AppColors.secondaryGold,
                  ),
                )
                .animate()
                .scale(duration: 800.ms, curve: Curves.easeOutBack)
                .fadeIn(duration: 600.ms),

                const SizedBox(height: 32),

                // Título del Sistema
                Text(
                  AppConstants.appName,
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    fontSize: 28,
                    fontWeight: FontWeight.w900,
                    color: Colors.white,
                    letterSpacing: -0.5,
                  ),
                )
                .animate()
                .slideY(begin: 0.3, end: 0, duration: 600.ms, curve: Curves.easeOut)
                .fadeIn(),

                const SizedBox(height: 8),

                Text(
                  AppConstants.institutionName,
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w500,
                    color: Colors.blue.shade200,
                  ),
                ),

                const SizedBox(height: 48),

                // Bar con indicador de carga
                SizedBox(
                  width: 320,
                  child: Column(
                    children: [
                      ClipRRect(
                        borderRadius: BorderRadius.circular(10),
                        child: const LinearProgressIndicator(
                          backgroundColor: Colors.white12,
                          color: AppColors.accentCyan,
                          minHeight: 6,
                        ),
                      ),
                      const SizedBox(height: 16),
                      AnimatedSwitcher(
                        duration: const Duration(milliseconds: 300),
                        child: Text(
                          _loadingMessage,
                          key: ValueKey(_loadingMessage),
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            fontSize: 13,
                            color: Colors.grey.shade400,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
`
  },
  {
    path: 'lib/presentation/screens/home_tablet_screen.dart',
    fileName: 'home_tablet_screen.dart',
    category: 'screens',
    description: 'Pantalla Principal Tablet en modo Kiosk. Incluye el AppBar institucional, botones principales, contadores superiores, zona fija de espera QR y notificación bottom toast de 2 segundos.',
    code: `import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_constants.dart';
import '../widgets/tablet_app_bar.dart';
import '../widgets/dashboard_card.dart';
import '../widgets/counter_badge_widget.dart';
import '../widgets/qr_scanner_waiting_widget.dart';
import '../widgets/recent_notification_toast.dart';
import 'history_screen.dart';
import 'settings_screen.dart';

enum ActiveDashboardTab { registerEntry, registerExit, history, settings }

class HomeTabletScreen extends StatefulWidget {
  const HomeTabletScreen({super.key});

  @override
  State<HomeTabletScreen> createState() => _HomeTabletScreenState();
}

class _HomeTabletScreenState extends State<HomeTabletScreen> {
  ActiveDashboardTab _activeTab = ActiveDashboardTab.registerEntry;

  // Estados del hardware y base de datos
  bool _isArduinoConnected = true;
  bool _isQrScannerConnected = true;
  bool _isDatabaseOnline = true;

  // Contadores de asistencia del día
  int _todayEntriesCount = 42;
  int _todayExitsCount = 18;

  // Registro más reciente para la barra flotante de 2 segundos
  Map<String, dynamic>? _lastScanRecord;

  // Método invocado cuando se recibe un QR del escáner / Arduino
  void _handleQrScanned(String studentCode, String studentName, String career) {
    final isEntry = _activeTab == ActiveDashboardTab.registerEntry;

    setState(() {
      if (isEntry) {
        _todayEntriesCount++;
      } else {
        _todayExitsCount++;
      }

      _lastScanRecord = {
        'studentName': studentName,
        'studentCode': studentCode,
        'career': career,
        'type': isEntry ? 'ENTRADA' : 'SALIDA',
        'timestamp': DateTime.now(),
      };
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.backgroundLight,
      body: SafeArea(
        child: Column(
          children: [
            // TOP APPBAR INSTITUCIONAL
            TabletAppBar(
              isArduinoConnected: _isArduinoConnected,
              isQrScannerConnected: _isQrScannerConnected,
              isDatabaseOnline: _isDatabaseOnline,
            ),

            // CONTENIDO PRINCIPAL TABLET (LANDSCAPE)
            Expanded(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  children: [
                    // FILA SUPERIOR: TARJETAS DE NAVEGACIÓN + CONTADORES
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.center,
                      children: [
                        // Cuatro Tarjetas Grandes de Menú
                        Expanded(
                          flex: 3,
                          child: Row(
                            children: [
                              DashboardCard(
                                title: 'Registrar Entrada',
                                icon: Icons.login_rounded,
                                isSelected: _activeTab == ActiveDashboardTab.registerEntry,
                                onTap: () => setState(() => _activeTab = ActiveDashboardTab.registerEntry),
                              ),
                              const SizedBox(width: 12),
                              DashboardCard(
                                title: 'Registrar Salida',
                                icon: Icons.logout_rounded,
                                isSelected: _activeTab == ActiveDashboardTab.registerExit,
                                onTap: () => setState(() => _activeTab = ActiveDashboardTab.registerExit),
                              ),
                              const SizedBox(width: 12),
                              DashboardCard(
                                title: 'Historial',
                                icon: Icons.history_rounded,
                                isSelected: _activeTab == ActiveDashboardTab.history,
                                onTap: () => setState(() => _activeTab = ActiveDashboardTab.history),
                              ),
                              const SizedBox(width: 12),
                              DashboardCard(
                                title: 'Configuración',
                                icon: Icons.settings_rounded,
                                isSelected: _activeTab == ActiveDashboardTab.settings,
                                onTap: () => setState(() => _activeTab = ActiveDashboardTab.settings),
                              ),
                            ],
                          ),
                        ),

                        const SizedBox(width: 16),

                        // Contadores superiores de Entradas y Salidas
                        CounterBadgeWidget(
                          entriesCount: _todayEntriesCount,
                          exitsCount: _todayExitsCount,
                        ),
                      ],
                    ),

                    const SizedBox(height: 16),

                    // ÁREA CENTRAL DE PANTALLA (Inmutable)
                    Expanded(
                      child: IndexedStack(
                        index: _getTabIndex(),
                        children: [
                          // ZONA DE ESPERA QR (Entrada o Salida)
                          QrScannerWaitingWidget(
                            modeLabel: _activeTab == ActiveDashboardTab.registerEntry
                                ? 'REGISTRO DE ENTRADA'
                                : 'REGISTRO DE SALIDA',
                            onSimulatedScan: _handleQrScanned,
                          ),

                          // PANTALLA DE HISTORIAL
                          const HistoryScreen(),

                          // PANTALLA DE CONFIGURACIÓN
                          SettingsScreen(
                            isArduinoConnected: _isArduinoConnected,
                            isDatabaseOnline: _isDatabaseOnline,
                            onToggleArduino: () => setState(() => _isArduinoConnected = !_isArduinoConnected),
                            onToggleDatabase: () => setState(() => _isDatabaseOnline = !_isDatabaseOnline),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),

            // BARRA FLOTANTE DE NOTIFICACIÓN DE 2 SEGUNDOS
            if (_lastScanRecord != null)
              RecentNotificationToast(
                record: _lastScanRecord!,
                onDismiss: () => setState(() => _lastScanRecord = null),
              ),
          ],
        ),
      ),
    );
  }

  int _getTabIndex() {
    switch (_activeTab) {
      case ActiveDashboardTab.registerEntry:
      case ActiveDashboardTab.registerExit:
        return 0;
      case ActiveDashboardTab.history:
        return 1;
      case ActiveDashboardTab.settings:
        return 2;
    }
  }
}
`
  },
  {
    path: 'lib/presentation/screens/history_screen.dart',
    fileName: 'history_screen.dart',
    category: 'screens',
    description: 'Vista completa de historial de asistencias registradas con buscador en tiempo real y filtros por tipo de evento.',
    code: `import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../core/constants/app_colors.dart';

class HistoryScreen extends StatefulWidget {
  const HistoryScreen({super.key});

  @override
  State<HistoryScreen> createState() => _HistoryScreenState();
}

class _HistoryScreenState extends State<HistoryScreen> {
  String _searchQuery = '';
  String _selectedFilter = 'TODOS';

  final List<Map<String, dynamic>> _mockHistory = [
    {
      'code': 'EST-2026-8942',
      'name': 'Juan Carlos Pérez Gómez',
      'career': 'Ingeniería en Sistemas Computacionales',
      'type': 'ENTRADA',
      'time': DateTime.now().subtract(const Duration(minutes: 12)),
      'synced': true,
    },
    {
      'code': 'EST-2026-3109',
      'name': 'María Fernanda Rodríguez Silva',
      'career': 'Licenciatura en Administración',
      'type': 'ENTRADA',
      'time': DateTime.now().subtract(const Duration(minutes: 25)),
      'synced': true,
    },
    {
      'code': 'EST-2026-7721',
      'name': 'Alejandro Mateo Morales Ruiz',
      'career': 'Ingeniería Mecatrónica',
      'type': 'SALIDA',
      'time': DateTime.now().subtract(const Duration(minutes: 40)),
      'synced': true,
    },
  ];

  @override
  Widget build(BuildContext context) {
    final filteredList = _mockHistory.where((item) {
      final matchesSearch = item['name'].toString().toLowerCase().contains(_searchQuery.toLowerCase()) ||
          item['code'].toString().toLowerCase().contains(_searchQuery.toLowerCase());
      final matchesFilter = _selectedFilter == 'TODOS' || item['type'] == _selectedFilter;
      return matchesSearch && matchesFilter;
    }).toList();

    return Container(
      decoration: BoxDecoration(
        color: AppColors.surfaceWhite,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: AppColors.cardBorder),
      ),
      padding: const EdgeInsets.all(20),
      child: Column(
        children: [
          // FILTRO Y BÚSQUEDA
          Row(
            children: [
              // Campo de Búsqueda
              Expanded(
                child: TextField(
                  onChanged: (val) => setState(() => _searchQuery = val),
                  decoration: InputDecoration(
                    hintText: 'Buscar por nombre o código estudiantil...',
                    prefixIcon: const Icon(Icons.search, color: AppColors.textSecondary),
                    filled: true,
                    fillColor: AppColors.backgroundLight,
                    contentPadding: const EdgeInsets.symmetric(vertical: 12, horizontal: 16),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(16),
                      borderSide: BorderSide.none,
                    ),
                  ),
                ),
              ),

              const SizedBox(width: 16),

              // Botones Segmentados de Filtro
              SegmentedButton<String>(
                segments: const [
                  ButtonSegment(value: 'TODOS', label: Text('Todos')),
                  ButtonSegment(value: 'ENTRADA', label: Text('Entradas')),
                  ButtonSegment(value: 'SALIDA', label: Text('Salidas')),
                ],
                selected: {_selectedFilter},
                onSelectionChanged: (Set<String> newSelection) {
                  setState(() => _selectedFilter = newSelection.first);
                },
              ),
            ],
          ),

          const SizedBox(height: 16),

          // TABLA DE REGISTROS
          Expanded(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(16),
              child: ListView.separated(
                itemCount: filteredList.length,
                separatorBuilder: (_, __) => const Divider(height: 1, color: AppColors.cardBorder),
                itemBuilder: (context, index) {
                  final item = filteredList[index];
                  final isEntry = item['type'] == 'ENTRADA';

                  return ListTile(
                    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    leading: Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: isEntry ? AppColors.successGreenBackground : const Color(0xFFFEF3C7),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Icon(
                        isEntry ? Icons.arrow_downward_rounded : Icons.arrow_upward_rounded,
                        color: isEntry ? AppColors.successGreen : AppColors.warningAmber,
                      ),
                    ),
                    title: Text(
                      item['name'],
                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15),
                    ),
                    subtitle: Text(
                      '\${item['code']} • \${item['career']}',
                      style: const TextStyle(color: AppColors.textSecondary, fontSize: 13),
                    ),
                    trailing: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          DateFormat('hh:mm:ss a').format(item['time']),
                          style: const TextStyle(
                            fontFamily: 'Monospace',
                            fontWeight: FontWeight.bold,
                            fontSize: 13,
                          ),
                        ),
                        const SizedBox(width: 16),
                        const Icon(Icons.cloud_done_rounded, color: AppColors.successGreen, size: 20),
                      ],
                    ),
                  );
                },
              ),
            ),
          ),
        ],
      ),
    );
  }
}
`
  },
  {
    path: 'lib/presentation/screens/settings_screen.dart',
    fileName: 'settings_screen.dart',
    category: 'screens',
    description: 'Pantalla de configuración técnica del sistema para gestión de Bluetooth Arduino HC-05 y sincronización con Firebase.',
    code: `import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';

class SettingsScreen extends StatelessWidget {
  final bool isArduinoConnected;
  final bool isDatabaseOnline;
  final VoidCallback onToggleArduino;
  final VoidCallback onToggleDatabase;

  const SettingsScreen({
    super.key,
    required this.isArduinoConnected,
    required this.isDatabaseOnline,
    required this.onToggleArduino,
    required this.onToggleDatabase,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.surfaceWhite,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: AppColors.cardBorder),
      ),
      padding: const EdgeInsets.all(24),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // PANEL DERECHO: ARDUINO / BLUETOOTH
          Expanded(
            child: _buildSectionCard(
              title: 'Módulo Hardware Arduino HC-05',
              icon: Icons.bluetooth_connected_rounded,
              statusText: isArduinoConnected ? 'CONECTADO (9600 bps)' : 'DESCONECTADO',
              statusColor: isArduinoConnected ? AppColors.successGreen : AppColors.errorRed,
              buttonText: isArduinoConnected ? 'Desconectar Arduino' : 'Conectar Arduino HC-05',
              onPressed: onToggleArduino,
              details: [
                'Dispositivo: Arduino Mega 2560 + HC-05',
                'Escáner QR: Lector Láser Serial 2D',
                'Puerto Serie: /dev/ttyUSB0 (SPP Bluetooth)',
              ],
            ),
          ),

          const SizedBox(width: 20),

          // PANEL IZQUIERDO: FIREBASE FIRESTORE
          Expanded(
            child: _buildSectionCard(
              title: 'Base de Datos Firebase',
              icon: Icons.cloud_queue_rounded,
              statusText: isDatabaseOnline ? 'EN LÍNEA' : 'MODO OFFLINE (Cache Local)',
              statusColor: isDatabaseOnline ? AppColors.successGreen : AppColors.warningAmber,
              buttonText: isDatabaseOnline ? 'Simular Modo Offline' : 'Restablecer Conexión',
              onPressed: onToggleDatabase,
              details: [
                'Proyecto ID: smart-school-access-db',
                'Colección: /attendance_records',
                'Persistencia Local Firestore: Habilitada',
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSectionCard({
    required String title,
    required IconData icon,
    required String statusText,
    required Color statusColor,
    required String buttonText,
    required VoidCallback onPressed,
    required List<String> details,
  }) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppColors.backgroundLight,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppColors.cardBorder),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, color: AppColors.primaryBlue, size: 28),
              const SizedBox(width: 12),
              Expanded(
                child: Text(
                  title,
                  style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                ),
              ),
            ],
          ),

          const SizedBox(height: 16),

          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            decoration: BoxDecoration(
              color: statusColor.withOpacity(0.15),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Text(
              statusText,
              style: TextStyle(color: statusColor, fontWeight: FontWeight.bold, fontSize: 12),
            ),
          ),

          const SizedBox(height: 16),

          ...details.map((text) => Padding(
                padding: const EdgeInsets.only(bottom: 8.0),
                child: Row(
                  children: [
                    const Icon(Icons.check_circle_outline, size: 16, color: AppColors.textMuted),
                    const SizedBox(width: 8),
                    Text(text, style: const TextStyle(fontSize: 13, color: AppColors.textSecondary)),
                  ],
                ),
              )),

          const Spacer(),

          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.primaryBlue,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
              onPressed: onPressed,
              child: Text(buttonText, style: const TextStyle(fontWeight: FontWeight.bold)),
            ),
          ),
        ],
      ),
    );
  }
}
`
  },
  {
    path: 'lib/presentation/widgets/tablet_app_bar.dart',
    fileName: 'tablet_app_bar.dart',
    category: 'widgets',
    description: 'AppBar institucional superior con hora en tiempo real, nombre del sistema y badges de estado del hardware.',
    code: `import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../core/constants/app_colors.dart';
import '../../core/constants/app_constants.dart';
import 'status_badge.dart';

class TabletAppBar extends StatelessWidget {
  final bool isArduinoConnected;
  final bool isQrScannerConnected;
  final bool isDatabaseOnline;

  const TabletAppBar({
    super.key,
    required this.isArduinoConnected,
    required this.isQrScannerConnected,
    required this.isDatabaseOnline,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      color: AppColors.primaryBlue,
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
      child: Row(
        children: [
          // Logo Institucional + Título
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: Colors.white10,
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Icon(Icons.shield, color: AppColors.secondaryGold, size: 28),
          ),
          const SizedBox(width: 16),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                AppConstants.appName,
                style: const TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.w800,
                  fontSize: 18,
                ),
              ),
              Text(
                AppConstants.systemSubTitle,
                style: TextStyle(
                  color: Colors.blue.shade200,
                  fontSize: 12,
                ),
              ),
            ],
          ),

          const Spacer(),

          // Indicadores de Estado de Hardware
          StatusBadge(
            label: 'Arduino',
            isConnected: isArduinoConnected,
            icon: Icons.memory,
          ),
          const SizedBox(width: 8),
          StatusBadge(
            label: 'Escáner QR',
            isConnected: isQrScannerConnected,
            icon: Icons.qr_code_scanner,
          ),
          const SizedBox(width: 8),
          StatusBadge(
            label: 'Base de Datos',
            isConnected: isDatabaseOnline,
            icon: Icons.cloud_queue,
          ),

          const SizedBox(width: 24),

          // Reloj en tiempo real
          StreamBuilder(
            stream: Stream.periodic(const Duration(seconds: 1)),
            builder: (context, snapshot) {
              final now = DateTime.now();
              return Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Text(
                    DateFormat('hh:mm:ss a').format(now),
                    style: const TextStyle(
                      color: Colors.white,
                      fontWeight: FontWeight.bold,
                      fontSize: 16,
                      fontFamily: 'Monospace',
                    ),
                  ),
                  Text(
                    DateFormat('EEEE, d MMMM yyyy', 'es_ES').format(now),
                    style: TextStyle(
                      color: Colors.blue.shade200,
                      fontSize: 11,
                    ),
                  ),
                ],
              );
            },
          ),
        ],
      ),
    );
  }
}
`
  },
  {
    path: 'lib/presentation/widgets/qr_scanner_waiting_widget.dart',
    fileName: 'qr_scanner_waiting_widget.dart',
    category: 'widgets',
    description: 'Área central inmutable de lectura QR con animación de láser de escaneo y simulación de lectura instantánea para pruebas.',
    code: `import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';

class QrScannerWaitingWidget extends StatelessWidget {
  final String modeLabel;
  final Function(String code, String name, String career) onSimulatedScan;

  const QrScannerWaitingWidget({
    super.key,
    required this.modeLabel,
    required this.onSimulatedScan,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.surfaceWhite,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: AppColors.cardBorder),
      ),
      padding: const EdgeInsets.all(24),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          // Banner de Modo Activo
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
            decoration: BoxDecoration(
              color: AppColors.primaryBlue.withOpacity(0.1),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Text(
              'MODO: \$modeLabel',
              style: const TextStyle(
                color: AppColors.primaryBlue,
                fontWeight: FontWeight.bold,
                fontSize: 13,
              ),
            ),
          ),

          const SizedBox(height: 24),

          // Marco del Escáner QR
          Container(
            width: 220,
            height: 220,
            decoration: BoxDecoration(
              color: AppColors.backgroundLight,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: AppColors.primaryBlue, width: 3),
            ),
            child: const Center(
              child: Icon(
                Icons.qr_code_2_rounded,
                size: 140,
                color: AppColors.primaryBlue,
              ),
            ),
          ),

          const SizedBox(height: 24),

          const Text(
            'Esperando Código QR...',
            style: TextStyle(
              fontSize: 22,
              fontWeight: FontWeight.bold,
              color: AppColors.textPrimary,
            ),
          ),

          const SizedBox(height: 8),

          const Text(
            'Por favor escanee el carnet estudiantil debajo del lector de código QR.',
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 14,
              color: AppColors.textSecondary,
            ),
          ),

          const SizedBox(height: 24),

          // Botones de Simulación de Prueba (Prueba rápida)
          Wrap(
            spacing: 12,
            children: [
              ActionChip(
                avatar: const Icon(Icons.flash_on, size: 16, color: AppColors.warningAmber),
                label: const Text('Simular QR: Juan Pérez'),
                onPressed: () => onSimulatedScan(
                  'EST-2026-8942',
                  'Juan Carlos Pérez Gómez',
                  'Ingeniería en Sistemas Computacionales',
                ),
              ),
              ActionChip(
                avatar: const Icon(Icons.flash_on, size: 16, color: AppColors.warningAmber),
                label: const Text('Simular QR: María Rodríguez'),
                onPressed: () => onSimulatedScan(
                  'EST-2026-3109',
                  'María Fernanda Rodríguez Silva',
                  'Licenciatura en Administración',
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
`
  },
  {
    path: 'lib/presentation/widgets/recent_notification_toast.dart',
    fileName: 'recent_notification_toast.dart',
    category: 'widgets',
    description: 'Barra flotante inferior de notificación con auto-ocultado exacto de 2 segundos. Muestra la confirmación de registro sin pausar el escáner.',
    code: `import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../core/constants/app_colors.dart';

class RecentNotificationToast extends StatefulWidget {
  final Map<String, dynamic> record;
  final VoidCallback onDismiss;

  const RecentNotificationToast({
    super.key,
    required this.record,
    required this.onDismiss,
  });

  @override
  State<RecentNotificationToast> createState() => _RecentNotificationToastState();
}

class _RecentNotificationToastState extends State<RecentNotificationToast> {
  @override
  void initState() {
    super.initState();
    // Temporizador estricto de 2 segundos
    Future.delayed(const Duration(seconds: 2), () {
      if (mounted) {
        widget.onDismiss();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final isEntry = widget.record['type'] == 'ENTRADA';

    return AnimatedContainer(
      duration: const Duration(milliseconds: 300),
      margin: const EdgeInsets.only(bottom: 16, left: 24, right: 24),
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
      decoration: BoxDecoration(
        color: AppColors.primaryBlueDark,
        borderRadius: BorderRadius.circular(16),
        boxShadow: const [
          BoxShadow(
            color: Colors.black26,
            blurRadius: 10,
            offset: Offset(0, 4),
          ),
        ],
      ),
      child: Row(
        children: [
          Icon(
            isEntry ? Icons.check_circle_rounded : Icons.exit_to_app_rounded,
            color: isEntry ? AppColors.successGreen : AppColors.warningAmber,
            size: 32,
          ),
          const SizedBox(width: 16),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                'REGISTRO EXITOSO (\${widget.record['type']})',
                style: TextStyle(
                  color: isEntry ? AppColors.successGreen : AppColors.warningAmber,
                  fontWeight: FontWeight.bold,
                  fontSize: 12,
                ),
              ),
              Text(
                widget.record['studentName'],
                style: const TextStyle(
                  color: Colors.white,
                  fontWeight: FontWeight.bold,
                  fontSize: 16,
                ),
              ),
            ],
          ),
          const Spacer(),
          Text(
            widget.record['studentCode'],
            style: const TextStyle(
              color: Colors.blue,
              fontFamily: 'Monospace',
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(width: 24),
          Text(
            DateFormat('hh:mm:ss a').format(widget.record['timestamp']),
            style: const TextStyle(color: Colors.white70, fontSize: 13),
          ),
        ],
      ),
    );
  }
}
`
  },
  {
    path: 'lib/presentation/widgets/counter_badge_widget.dart',
    fileName: 'counter_badge_widget.dart',
    category: 'widgets',
    description: 'Widget de contadores de Entradas y Salidas del día para la esquina superior derecha.',
    code: `import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';

class CounterBadgeWidget extends StatelessWidget {
  final int entriesCount;
  final int exitsCount;

  const CounterBadgeWidget({
    super.key,
    required this.entriesCount,
    required this.exitsCount,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        _buildBadge('Entradas Hoy', entriesCount, AppColors.successGreen, Icons.south_east_rounded),
        const SizedBox(width: 12),
        _buildBadge('Salidas Hoy', exitsCount, AppColors.warningAmber, Icons.north_east_rounded),
      ],
    );
  }

  Widget _buildBadge(String label, int count, Color color, IconData icon) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: BoxDecoration(
        color: AppColors.surfaceWhite,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.cardBorder),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: color.withOpacity(0.15),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(icon, color: color, size: 20),
          ),
          const SizedBox(width: 12),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                label,
                style: const TextStyle(fontSize: 11, color: AppColors.textSecondary, fontWeight: FontWeight.bold),
              ),
              Text(
                '\$count',
                style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: AppColors.textPrimary),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
`
  }
];
