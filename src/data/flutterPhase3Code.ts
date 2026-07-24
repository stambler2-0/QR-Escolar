import { FlutterCodeFile } from '../types';

export const FLUTTER_PHASE_3_FILES: FlutterCodeFile[] = [
  {
    path: 'lib/core/navigation/app_routes.dart',
    fileName: 'app_routes.dart',
    category: 'core',
    description: 'Constantes de nombres y rutas URL del sistema de navegación declarativa GoRouter.',
    code: `class AppRoutes {
  // Rutas Nativas
  static const String splash = '/';
  static const String splashName = 'splash';

  static const String home = '/home';
  static const String homeName = 'home';

  static const String history = '/history';
  static const String historyName = 'history';

  static const String settings = '/settings';
  static const String settingsName = 'settings';

  // Parámetros de consulta (Query Params)
  static const String paramMode = 'mode'; // 'entry' | 'exit'
}
`
  },
  {
    path: 'lib/core/navigation/app_router.dart',
    fileName: 'app_router.dart',
    category: 'core',
    description: 'Configuración principal de GoRouter en Flutter. Define la tabla de rutas, transiciones animadas de desvanecimiento FadeTransition, guardas de redirección y pantalla de error 404.',
    code: `import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../presentation/screens/splash_screen.dart';
import '../../presentation/screens/home_tablet_screen.dart';
import '../../presentation/screens/history_screen.dart';
import '../../presentation/screens/settings_screen.dart';
import 'app_routes.dart';

final GlobalKey<NavigatorState> _rootNavigatorKey = GlobalKey<NavigatorState>(debugLabel: 'root');

class AppRouter {
  static final GoRouter router = GoRouter(
    navigatorKey: _rootNavigatorKey,
    initialLocation: AppRoutes.splash,
    debugLogDiagnostics: true,
    routes: [
      // 1. RUTA SPLASH (Pantalla de Carga)
      GoRoute(
        path: AppRoutes.splash,
        name: AppRoutes.splashName,
        builder: (context, state) => const SplashScreen(),
      ),

      // 2. RUTA HOME TABLET (Pantalla Principal Kiosk)
      GoRoute(
        path: AppRoutes.home,
        name: AppRoutes.homeName,
        pageBuilder: (context, state) {
          final modeParam = state.uri.queryParameters[AppRoutes.paramMode] ?? 'entry';
          return CustomTransitionPage<void>(
            key: state.pageKey,
            child: HomeTabletScreen(initialMode: modeParam),
            transitionsBuilder: (context, animation, secondaryAnimation, child) {
              return FadeTransition(opacity: animation, child: child);
            },
            transitionDuration: const Duration(milliseconds: 300),
          );
        },
      ),

      // 3. RUTA HISTORIAL
      GoRoute(
        path: AppRoutes.history,
        name: AppRoutes.historyName,
        pageBuilder: (context, state) => CustomTransitionPage<void>(
          key: state.pageKey,
          child: const Scaffold(
            body: SafeArea(child: HistoryScreen()),
          ),
          transitionsBuilder: (context, animation, secondaryAnimation, child) {
            return FadeTransition(opacity: animation, child: child);
          },
        ),
      ),

      // 4. RUTA CONFIGURACIÓN
      GoRoute(
        path: AppRoutes.settings,
        name: AppRoutes.settingsName,
        pageBuilder: (context, state) => CustomTransitionPage<void>(
          key: state.pageKey,
          child: Scaffold(
            body: SafeArea(
              child: SettingsScreen(
                isArduinoConnected: true,
                isDatabaseOnline: true,
                onToggleArduino: () {},
                onToggleDatabase: () {},
              ),
            ),
          ),
          transitionsBuilder: (context, animation, secondaryAnimation, child) {
            return FadeTransition(opacity: animation, child: child);
          },
        ),
      ),
    ],

    // Manejador de Error 404 (Ruta No Encontrada)
    errorBuilder: (context, state) => Scaffold(
      backgroundColor: const Color(0xFF003366),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.error_outline_rounded, color: Colors.amber, size: 64),
            const SizedBox(height: 16),
            Text(
              'Ruta no encontrada: \${state.uri.path}',
              style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 24),
            ElevatedButton.icon(
              onPressed: () => context.go(AppRoutes.home),
              icon: const Icon(Icons.home_rounded),
              label: const Text('Volver al Inicio Kiosk'),
            ),
          ],
        ),
      ),
    ),
  );
}
`
  },
  {
    path: 'lib/core/navigation/router_notifier.dart',
    fileName: 'router_notifier.dart',
    category: 'core',
    description: 'Notifier de estado de navegación para escuchar eventos de autenticación/hardware y redireccionar automáticamente.',
    code: `import 'package:flutter/material.dart';

class RouterNotifier extends ChangeNotifier {
  bool _isInitialized = false;

  bool get isInitialized => _isInitialized;

  void completeInitialization() {
    _isInitialized = true;
    notifyListeners();
  }

  // Lógica de redirección dinámica para GoRouter redirect
  String? redirectGuard(BuildContext context, Uri uri) {
    // Si el sistema no se ha inicializado y no está en splash, forzar splash
    if (!_isInitialized && uri.path != '/') {
      return '/';
    }

    // Si ya está inicializado y está en splash, ir a home
    if (_isInitialized && uri.path == '/') {
      return '/home';
    }

    return null; // Permitir navegación normal
  }
}
`
  },
  {
    path: 'lib/core/navigation/navigation_helpers.dart',
    fileName: 'navigation_helpers.dart',
    category: 'navigation',
    description: 'Extensiones de soporte sobre BuildContext para simplificar llamadas de navegación fuertemente tipadas.',
    code: `import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'app_routes.dart';

extension NavigationExtensions on BuildContext {
  /// Navega a la pantalla principal Kiosk en modo entrada o salida
  void goHome({String mode = 'entry'}) {
    goNamed(
      AppRoutes.homeName,
      queryParameters: {AppRoutes.paramMode: mode},
    );
  }

  /// Navega a la pantalla de Historial
  void goHistory() {
    goNamed(AppRoutes.historyName);
  }

  /// Navega a la pantalla de Configuración
  void goSettings() {
    goNamed(AppRoutes.settingsName);
  }

  /// Regresa a la pantalla anterior si existe en la pila
  void popOrHome() {
    if (canPop()) {
      pop();
    } else {
      goHome();
    }
  }
}
`
  },
  {
    path: 'lib/main.dart',
    fileName: 'main.dart',
    category: 'main',
    description: 'Punto de entrada actualizado para usar GoRouter con MaterialApp.router.',
    code: `import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'core/constants/app_constants.dart';
import 'core/navigation/app_router.dart';
import 'core/theme/app_theme.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();

  // Forzar orientación horizontal (Landscape) para Tablet de 10-11 pulgadas
  SystemChrome.setPreferredOrientations([
    DeviceOrientation.landscapeLeft,
    DeviceOrientation.landscapeRight,
  ]);

  // Modo Kiosk inmersivo sin barras de navegación del sistema Android
  SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);

  runApp(const SmartSchoolAccessApp());
}

class SmartSchoolAccessApp extends StatelessWidget {
  const SmartSchoolAccessApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: AppConstants.appName,
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      routerConfig: AppRouter.router,
    );
  }
}
`
  }
];
