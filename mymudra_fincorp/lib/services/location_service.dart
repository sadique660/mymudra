import 'package:geolocator/geolocator.dart';
import 'package:geocoding/geocoding.dart';

class LocationService {
  /// Check if location service is enabled
  static Future<bool> isLocationServiceEnabled() async {
    return await Geolocator.isLocationServiceEnabled();
  }

  /// Check location permission status
  static Future<LocationPermission> checkPermission() async {
    return await Geolocator.checkPermission();
  }

  /// Request location permission
  static Future<LocationPermission> requestPermission() async {
    return await Geolocator.requestPermission();
  }

  /// Open location settings
  static Future<bool> openLocationSettings() async {
    return await Geolocator.openLocationSettings();
  }

  /// Get current location with proper error handling
  static Future<Position> getCurrentLocation() async {
    // Check if location service is enabled
    bool serviceEnabled = await Geolocator.isLocationServiceEnabled();
    if (!serviceEnabled) {
      throw Exception(
        'Location service is disabled. Please enable it in settings.',
      );
    }

    // Check permission
    LocationPermission permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
      if (permission == LocationPermission.denied) {
        throw Exception('Location permission denied.');
      }
    }

    if (permission == LocationPermission.deniedForever) {
      throw Exception(
        'Location permission permanently denied. Please enable it in app settings.',
      );
    }

    // Get current position
    return await Geolocator.getCurrentPosition(
      locationSettings: const LocationSettings(
        accuracy: LocationAccuracy.high,
        timeLimit: Duration(seconds: 10),
      ),
    );
  }

  /// Get location with address using geocoding
  static Future<Map<String, dynamic>> getLocationWithAddress() async {
    try {
      // Check if location services are enabled
      bool serviceEnabled = await Geolocator.isLocationServiceEnabled();
      if (!serviceEnabled) {
        return {
          'address': 'Office_Location',
          'latitude': null,
          'longitude': null,
        };
      }

      // Check and request location permissions
      LocationPermission permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
        if (permission == LocationPermission.denied) {
          return {
            'address': 'Office_Location',
            'latitude': null,
            'longitude': null,
          };
        }
      }

      if (permission == LocationPermission.deniedForever) {
        return {
          'address': 'Office_Location',
          'latitude': null,
          'longitude': null,
        };
      }

      // Get current position
      Position position = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(
          accuracy: LocationAccuracy.high,
          timeLimit: Duration(seconds: 10),
        ),
      );

      // Get address from coordinates using reverse geocoding
      try {
        List<Placemark> placemarks = await placemarkFromCoordinates(
          position.latitude,
          position.longitude,
        );

        if (placemarks.isNotEmpty) {
          final place = placemarks.first;
          // Build address string from placemark
          final addressParts = [
            if (place.name != null && place.name!.isNotEmpty) place.name,
            if (place.subLocality != null && place.subLocality!.isNotEmpty)
              place.subLocality,
            if (place.locality != null && place.locality!.isNotEmpty)
              place.locality,
            if (place.administrativeArea != null &&
                place.administrativeArea!.isNotEmpty)
              place.administrativeArea,
            if (place.postalCode != null && place.postalCode!.isNotEmpty)
              place.postalCode,
          ];

          final address = addressParts.join(', ');

          return {
            'address': address.isNotEmpty ? address : 'Office_Location',
            'latitude': position.latitude,
            'longitude': position.longitude,
          };
        }
      } catch (geocodingError) {
        // If geocoding fails, still send coordinates with fallback address
        return {
          'address': 'Lat: ${position.latitude.toStringAsFixed(4)}, Lng: ${position.longitude.toStringAsFixed(4)}',
          'latitude': position.latitude,
          'longitude': position.longitude,
        };
      }

      // Fallback with coordinates
      return {
        'address': 'Lat: ${position.latitude.toStringAsFixed(4)}, Lng: ${position.longitude.toStringAsFixed(4)}',
        'latitude': position.latitude,
        'longitude': position.longitude,
      };
    } catch (e) {
      // If any error occurs, return default location
      return {
        'address': 'Office_Location',
        'latitude': null,
        'longitude': null,
      };
    }
  }

  static String? positionToString(Position? position) {
    if (position == null) return null;
    return '${position.latitude},${position.longitude}';
  }
}
