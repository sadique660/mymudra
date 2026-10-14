import '../config/app_config.dart';
import '../models/loan_type_model.dart';
import 'mobile_encryption.dart';

class LoanTypeService {
  // Fetch all active loan types
  static Future<List<LoanType>> getLoanTypes(String token) async {
    try {
      final data = await getEncryptedJson(
        Uri.parse('${AppConfig.baseUrl}/api/mobile/loan-types'),
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
      );
      final List<dynamic> items = data['items'] as List;

      // Filter only active loan types
      return items
          .map((item) => LoanType.fromJson(item))
          .where((loanType) => loanType.isActive)
          .toList();
    } catch (e) {
      throw Exception('Failed to load loan types: $e');
    }
  }
}
