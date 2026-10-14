import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import 'package:permission_handler/permission_handler.dart';
import 'screens/login_screen.dart';
import 'screens/home_screen.dart';
import 'screens/profile_screen.dart';
import 'screens/leads/assigned_leads_screen.dart';
import 'screens/leads/followup_leads_screen.dart';
import 'screens/leads/create_lead_screen.dart';
import 'screens/leads/lead_detail_screen.dart';
import 'screens/field_visit/assigned_visits_screen.dart';
import 'screens/field_visit/followup_visits_screen.dart';
import 'screens/field_visits/create_field_visit_screen.dart';
import 'screens/client_login/converted_clients_mobile_screen.dart';
import 'screens/client_login/client_logins_list_mobile_screen.dart';
import 'screens/client_login/converted_clients_screen.dart';
import 'screens/client_login/client_login_screen.dart';
import 'screens/client_login/create_client_login_screen.dart';
import 'screens/converted_leads_screen.dart';
import 'providers/auth_provider.dart';
import 'providers/lead_provider.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Request permissions on app launch
  await _requestInitialPermissions();

  final authProvider = AuthProvider();
  await authProvider.init();
  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider.value(value: authProvider),
        ChangeNotifierProvider(create: (_) => LeadProvider()),
      ],
      child: const MyApp(),
    ),
  );
}

Future<void> _requestInitialPermissions() async {
  // Request critical permissions
  await [
    Permission.location,
    Permission.phone,
    Permission.camera,
    Permission.photos,
  ].request();
}

// ============================================================================
// APP
// ============================================================================
class MyApp extends StatelessWidget {
  const MyApp({super.key});

  ColorScheme _buildColorScheme() {
    // Mirrors frontend/src/app/globals.css (light theme)
    // primary: oklch(0.205 0 0) ~ near #111111 (neutral dark)
    // background/card: white, border/input: very light neutral
    const primary = Color(0xFF111111);
    const background = Color(0xFFFFFFFF);
    const surface = Color(0xFFFFFFFF);
    const outline = Color(0xFFE5E7EB);
    const onSurface = Color(0xFF111827);
    const onSurfaceVariant = Color(0xFF6B7280);

    return const ColorScheme(
      brightness: Brightness.light,
      primary: primary,
      onPrimary: Colors.white,
      secondary: Color(0xFFF5F5F5),
      onSecondary: primary,
      error: Color(0xFFDC2626),
      onError: Colors.white,
      surface: surface,
      onSurface: onSurface,
      surfaceContainerHighest: Color(0xFFF9FAFB),
      onSurfaceVariant: onSurfaceVariant,
      outline: outline,
      outlineVariant: outline,
      shadow: Colors.black,
      scrim: Colors.black,
      inverseSurface: Color(0xFF111827),
      onInverseSurface: Colors.white,
      inversePrimary: Colors.white,
      tertiary: Color(0xFFF5F5F5),
      onTertiary: primary,
    ).copyWith(background: background, onBackground: onSurface);
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'MyMudra FinCorp',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: _buildColorScheme(),
        useMaterial3: true,
        scaffoldBackgroundColor: _buildColorScheme().background,
        appBarTheme: AppBarTheme(
          centerTitle: true,
          elevation: 0,
          backgroundColor: _buildColorScheme().background,
          foregroundColor: _buildColorScheme().onBackground,
          surfaceTintColor: Colors.transparent,
        ),
        cardTheme: CardThemeData(
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
            side: BorderSide(color: _buildColorScheme().outlineVariant),
          ),
        ),
        inputDecorationTheme: InputDecorationTheme(
          border: OutlineInputBorder(borderRadius: BorderRadius.circular(14)),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(14),
            borderSide: BorderSide(color: _buildColorScheme().outlineVariant),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(14),
            borderSide: BorderSide(
              color: _buildColorScheme().primary,
              width: 1.4,
            ),
          ),
          filled: true,
          fillColor: _buildColorScheme().surface,
        ),
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            padding: const EdgeInsets.symmetric(vertical: 16),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12),
            ),
          ),
        ),
      ),
      routerConfig: _router(context),
    );
  }

  GoRouter _router(BuildContext context) {
    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    return GoRouter(
      initialLocation: '/login',
      refreshListenable: authProvider,
      redirect: (context, state) {
        final isLoggedIn = authProvider.isAuthenticated;
        final isLoggingIn = state.matchedLocation == '/login';
        if (!isLoggedIn && !isLoggingIn) return '/login';
        if (isLoggedIn && isLoggingIn) return '/home';
        return null;
      },
      routes: [
        GoRoute(
          path: '/login',
          builder: (context, state) => const LoginScreen(),
        ),
        GoRoute(path: '/home', builder: (context, state) => const HomeScreen()),
        GoRoute(
          path: '/profile',
          builder: (context, state) => const ProfileScreen(),
        ),
        // Leads routes
        GoRoute(
          path: '/leads/assigned',
          builder: (context, state) => const AssignedLeadsScreen(),
        ),
        GoRoute(
          path: '/leads/followup',
          builder: (context, state) => const FollowupLeadsScreen(),
        ),
        GoRoute(
          path: '/leads/create',
          builder: (context, state) => const CreateLeadScreen(),
        ),
        GoRoute(
          path: '/leads/:id',
          builder: (context, state) {
            final id = state.pathParameters['id']!;
            final source = state.uri.queryParameters['source'] ?? 'assigned';
            return LeadDetailScreen(leadId: id, source: source);
          },
        ),
        // Field Visit routes
        GoRoute(
          path: '/field-visit/assigned',
          builder: (context, state) => const AssignedVisitsScreen(),
        ),
        GoRoute(
          path: '/field-visit/followup',
          builder: (context, state) => const FollowUpVisitsScreen(),
        ),
        // New Field Visit submission (independent)
        GoRoute(
          path: '/field-visits/create',
          builder: (context, state) => const CreateFieldVisitScreen(),
        ),
        // Client Login Management (Supervisor) - Mobile Screens
        GoRoute(
          path: '/client-login/converted-clients',
          builder: (context, state) => const ConvertedClientsMobileScreen(),
        ),
        GoRoute(
          path: '/client-login/client-logins',
          builder: (context, state) => const ClientLoginsListMobileScreen(),
        ),
        // Client Login routes (old admin routes - keep for compatibility)
        GoRoute(
          path: '/client-login/converted',
          builder: (context, state) => const ConvertedClientsScreen(),
        ),
        GoRoute(
          path: '/client-login/login',
          builder: (context, state) => const ClientLoginScreen(),
        ),
        GoRoute(
          path: '/client-login/create',
          builder: (context, state) {
            final extra = state.extra as Map<String, dynamic>? ?? {};
            final leadId = extra['leadId'] as String? ?? '';
            final clientName = extra['clientName'] as String? ?? '';
            return CreateClientLoginScreen(
              leadId: leadId,
              clientName: clientName,
            );
          },
        ),
        // Converted Leads route for all roles
        GoRoute(
          path: '/converted-leads',
          builder: (context, state) => const ConvertedLeadsScreen(),
        ),
      ],
    );
  }
}
