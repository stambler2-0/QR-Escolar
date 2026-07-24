import { FlutterCodeFile } from '../types';

export const FLUTTER_PHASE_1_FILES: FlutterCodeFile[] = [
  {
    path: 'pubspec.yaml',
    fileName: 'pubspec.yaml',
    category: 'core',
    description: 'Configuración de dependencias del proyecto Flutter (Material 3, Riverpod, GoRouter, Firebase, Google Fonts).',
    code: `name: smart_school_access_control
description: "Smart School Access Control System using QR Codes - Tablet App"
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.2.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  flutter_localizations:
    sdk: flutter
  
  # State Management & Routing
  flutter_riverpod: ^2.5.1
  go_router: ^13.2.0

  # UI & Design
  google_fonts: ^6.1.0
  flutter_animate: ^4.5.0
  intl: ^0.19.0
  lucide_icons: ^0.257.0

  # Firebase Core
  firebase_core: ^2.27.0
  cloud_firestore: ^4.15.8
  firebase_auth: ^4.17.8

  # Communication & Hardware
  flutter_bluetooth_serial: ^0.4.0
  qr_code_scanner: ^1.0.1

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^3.0.0

flutter:
  uses-material-design: true
  assets:
    - assets/images/
    - assets/icons/
`
  },
  {
    path: 'lib/main.dart',
    fileName: 'main.dart',
    category: 'main',
    description: 'Punto de entrada principal de la aplicación Flutter inicializando Riverpod y GoRouter.',
    code: `import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'core/theme/app_theme.dart';
import 'core/constants/app_constants.dart';
import 'presentation/screens/home_tablet_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Forzar orientación horizontal (Landscape) en tablets de 10-11 pulgadas
  await SystemChrome.setPreferredOrientations([
    DeviceOrientation.landscapeLeft,
    DeviceOrientation.landscapeRight,
  ]);

  // Ocultar barras del sistema para experiencia Inmersiva Kiosk
  SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);

  runApp(
    const ProviderScope(
      child: SmartSchoolAccessApp(),
    ),
  );
}

class SmartSchoolAccessApp extends ConsumerWidget {
  const SmartSchoolAppAccess({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return MaterialApp(
      title: AppConstants.appName,
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: ThemeMode.light, // Modo claro institucional predeterminado
      home: const HomeTabletScreen(),
    );
  }
}
`
  },
  {
    path: 'lib/core/constants/app_colors.dart',
    fileName: 'app_colors.dart',
    category: 'theme',
    description: 'Paleta de colores institucionales de Material Design 3.',
    code: `import 'package:flutter/material.dart';

class AppColors {
  // Colores Primarios Institucionales
  static const Color primaryBlue = Color(0xFF003366); // Azul Institucional
  static const Color primaryBlueLight = Color(0xFF1E40AF);
  static const Color primaryBlueDark = Color(0xFF0F172A);

  // Colores Secundarios
  static const Color secondaryGold = Color(0xFFD97706);
  static const Color accentCyan = Color(0xFF0284C7);

  // Fondos y Superficies
  static const Color backgroundLight = Color(0xFFF8FAFC);
  static const Color surfaceWhite = Color(0xFFFFFFFF);
  static const Color cardBorder = Color(0xFFE2E8F0);

  // Estados
  static const Color successGreen = Color(0xFF16A34A);
  static const Color successGreenBackground = Color(0xFFDCFCE7);
  static const Color warningAmber = Color(0xFFD97706);
  static const Color errorRed = Color(0xFFDC2626);

  // Textos
  static const Color textPrimary = Color(0xFF0F172A);
  static const Color textSecondary = Color(0xFF64748B);
  static const Color textMuted = Color(0xFF94A3B8);
}
`
  },
  {
    path: 'lib/core/constants/app_constants.dart',
    fileName: 'app_constants.dart',
    category: 'core',
    description: 'Constantes de texto, versiones y parámetros globales.',
    code: `class AppConstants {
  static const String appName = 'Smart School Access Control System';
  static const String institutionName = 'Instituto Tecnológico Superior';
  static const String systemSubTitle = 'Control de Acceso mediante Código QR';
  
  // Tiempos
  static const int scanToastDurationSeconds = 2;
  static const int qrTimeoutMilliseconds = 3000;

  // Baudrate Serial para Arduino
  static const int bluetoothBaudRate = 9600;
}
`
  },
  {
    path: 'lib/core/theme/app_theme.dart',
    fileName: 'app_theme.dart',
    category: 'theme',
    description: 'Configuración del AppTheme utilizando Material Design 3.',
    code: `import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../constants/app_colors.dart';

class AppTheme {
  static ThemeData get lightTheme {
    return ThemeData(
      useMaterial3: true,
      colorScheme: ColorScheme.fromSeed(
        seedColor: AppColors.primaryBlue,
        primary: AppColors.primaryBlue,
        surface: AppColors.surfaceWhite,
        background: AppColors.backgroundLight,
        error: AppColors.errorRed,
      ),
      scaffoldBackgroundColor: AppColors.backgroundLight,
      textTheme: GoogleFonts.plusJakartaSansTextTheme().copyWith(
        displayLarge: GoogleFonts.plusJakartaSans(
          fontSize: 28,
          fontWeight: FontWeight.bold,
          color: AppColors.textPrimary,
        ),
        titleLarge: GoogleFonts.plusJakartaSans(
          fontSize: 20,
          fontWeight: FontWeight.w700,
          color: AppColors.textPrimary,
        ),
        bodyLarge: GoogleFonts.plusJakartaSans(
          fontSize: 16,
          fontWeight: FontWeight.normal,
          color: AppColors.textPrimary,
        ),
        bodyMedium: GoogleFonts.plusJakartaSans(
          fontSize: 14,
          color: AppColors.textSecondary,
        ),
      ),
      cardTheme: CardTheme(
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: AppColors.cardBorder, width: 1),
        ),
        color: AppColors.surfaceWhite,
      ),
    );
  }

  static ThemeData get darkTheme => lightTheme;
}
`
  },
  {
    path: 'lib/presentation/widgets/status_badge.dart',
    fileName: 'status_badge.dart',
    category: 'widgets',
    description: 'Widget reutilizable para indicadores de estado (Arduino, Escáner QR, Base de datos).',
    code: `import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';

class StatusBadge extends StatelessWidget {
  final String label;
  final bool isConnected;
  final IconData icon;

  const StatusBadge({
    super.key,
    required this.label,
    required this.isConnected,
    required this.icon,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: isConnected 
            ? AppColors.successGreenBackground 
            : const Color(0xFFFEE2E2),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: isConnected ? AppColors.successGreen : AppColors.errorRed,
          width: 1,
        ),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            icon,
            size: 14,
            color: isConnected ? AppColors.successGreen : AppColors.errorRed,
          ),
          const SizedBox(width: 6),
          Text(
            label,
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: isConnected ? const Color(0xFF15803D) : AppColors.errorRed,
            ),
          ),
          const SizedBox(width: 6),
          Container(
            width: 8,
            height: 8,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: isConnected ? AppColors.successGreen : AppColors.errorRed,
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
    path: 'lib/presentation/widgets/dashboard_card.dart',
    fileName: 'dashboard_card.dart',
    category: 'widgets',
    description: 'Tarjeta Material interactiva de gran tamaño para el menú de navegación tablet.',
    code: `import 'package:flutter/material.dart';
import '../../core/constants/app_colors.dart';

class DashboardCard extends StatelessWidget {
  final String title;
  final IconData icon;
  final bool isSelected;
  final VoidCallback onTap;

  const DashboardCard({
    super.key,
    required this.title,
    required this.icon,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        child: Material(
          color: isSelected ? AppColors.primaryBlue : AppColors.surfaceWhite,
          borderRadius: BorderRadius.circular(16),
          elevation: isSelected ? 4 : 0,
          child: InkWell(
            onTap: onTap,
            borderRadius: BorderRadius.circular(16),
            child: Container(
              padding: const EdgeInsets.symmetric(vertical: 20, horizontal: 16),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(16),
                border: Border.all(
                  color: isSelected ? AppColors.primaryBlue : AppColors.cardBorder,
                  width: 1.5,
                ),
              ),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(
                    icon,
                    size: 32,
                    color: isSelected ? Colors.white : AppColors.primaryBlue,
                  ),
                  const SizedBox(height: 10),
                  Text(
                    title,
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                      color: isSelected ? Colors.white : AppColors.textPrimary,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
`
  },
  {
    path: 'lib/presentation/widgets/responsive_tablet_builder.dart',
    fileName: 'responsive_tablet_builder.dart',
    category: 'widgets',
    description: 'Garantiza el escalado perfecto y la maquetación responsiva en pantallas tablet de 10 a 11 pulgadas.',
    code: `import 'package:flutter/material.dart';

class ResponsiveTabletBuilder extends StatelessWidget {
  final Widget child;

  const ResponsiveTabletBuilder({super.key, required this.child});

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        // Optimización específica para tablets horizontales (landscape > 800px)
        final isLandscapeTablet = constraints.maxWidth >= 800;

        return Center(
          child: Container(
            constraints: const BoxConstraints(
              maxWidth: 1280,
              maxHeight: 800,
            ),
            child: child,
          ),
        );
      },
    );
  }
}
`
  }
];
