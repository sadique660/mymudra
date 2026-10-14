import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class ConvertedClientsScreen extends StatefulWidget {
  const ConvertedClientsScreen({super.key});

  @override
  State<ConvertedClientsScreen> createState() => _ConvertedClientsScreenState();
}

class _ConvertedClientsScreenState extends State<ConvertedClientsScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) {
        context.go('/client-login/converted-clients');
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvoked: (didPop) async {
        if (!didPop) {
          context.go('/home');
        }
      },
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Converted Clients'),
          leading: IconButton(
            icon: const Icon(Icons.arrow_back),
            onPressed: () => context.go('/home'),
          ),
        ),
        body: const Center(child: CircularProgressIndicator()),
      ),
    );
  }
}
