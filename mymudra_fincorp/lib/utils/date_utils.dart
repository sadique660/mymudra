import 'package:intl/intl.dart';

/// IST timezone utilities for Flutter app
/// Backend already stores time in IST, so we just parse and display as-is

class ISTDateUtils {
  /// Parse ISO string from backend (already in IST) and return DateTime
  /// Backend stores IST time directly, so no conversion needed
  static DateTime parseDateTime(String isoString) {
    // Backend returns IST time with Z suffix (e.g., "2024-11-05T22:17:00.000Z")
    // This is actually IST time, not UTC, so parse it directly
    final dateTime = DateTime.parse(isoString);
    // Return as local datetime without timezone conversion
    return DateTime(
      dateTime.year,
      dateTime.month,
      dateTime.day,
      dateTime.hour,
      dateTime.minute,
      dateTime.second,
      dateTime.millisecond,
    );
  }

  /// Format DateTime to IST time string (hh:mm a)
  static String formatTime(String? isoString) {
    if (isoString == null) return 'Not marked';
    try {
      final dateTime = parseDateTime(isoString);
      return DateFormat('hh:mm a').format(dateTime);
    } catch (e) {
      return 'Not marked';
    }
  }

  /// Format DateTime to IST date string (dd MMM yyyy)
  static String formatDate(String? isoString) {
    if (isoString == null) return '';
    try {
      final dateTime = parseDateTime(isoString);
      return DateFormat('dd MMM yyyy').format(dateTime);
    } catch (e) {
      return '';
    }
  }

  /// Format DateTime to IST datetime string (dd MMM yyyy, hh:mm a)
  static String formatDateTime(String? isoString) {
    if (isoString == null) return '';
    try {
      final dateTime = parseDateTime(isoString);
      return DateFormat('dd MMM yyyy, hh:mm a').format(dateTime);
    } catch (e) {
      return '';
    }
  }

  /// Get current time in IST (regardless of device timezone)
  static DateTime nowIST() {
    // IST is UTC+5:30
    return DateTime.now().toUtc().add(const Duration(hours: 5, minutes: 30));
  }

  /// Get today's date in IST (start of day)
  static DateTime todayIST() {
    final now = nowIST();
    return DateTime(now.year, now.month, now.day);
  }
}
