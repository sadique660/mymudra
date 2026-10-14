import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class FieldVisitLeadsScreen extends StatefulWidget {
  const FieldVisitLeadsScreen({super.key});

  @override
  State<FieldVisitLeadsScreen> createState() => _FieldVisitLeadsScreenState();
}

class _FieldVisitLeadsScreenState extends State<FieldVisitLeadsScreen> {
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
          title: const Text('Field Visit Leads'),
          leading: IconButton(
            icon: const Icon(Icons.arrow_back),
            onPressed: () => context.go('/home'),
          ),
        ),
        body: const Center(
          child: Text(
            'Field Visit Leads Screen',
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 18),
          ),
        ),
      ),
    );
  }
}
