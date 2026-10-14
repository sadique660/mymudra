"use client";

import { useEffect, useState } from "react";
import { Button } from "@/shared/ui/button/Button";
import { Clock, CheckCircle2, LogIn, LogOut, RefreshCw } from "lucide-react";
import { api } from "@/shared/api/api";

interface TodayAttendance {
  checkInTime: string | null;
  checkOutTime: string | null;
  workHours: number | null;
}

export default function StaffAttendancePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isMarking, setIsMarking] = useState(false);
  const [attendance, setAttendance] = useState<TodayAttendance | null>(null);

  const getBrowserLocation = async (): Promise<
    | {
        latitude: number;
        longitude: number;
      }
    | null
  > => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      return null;
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        () => {
          // If geolocation fails or is denied, fall back to null and let
          // the caller use a default location string (Office_Location),
          // similar to the mobile app's behavior.
          resolve(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        }
      );
    });
  };

  const formatTime = (value: string | null) => {
    if (!value) return "--:--";
    const d = new Date(value);
    if (isNaN(d.getTime())) return value;
    // Value is already stored in local time but marked as Z; treat it as fixed clock time
    // by formatting in UTC without adding another offset, and show in 12-hour format.
    return d.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "UTC",
    });
  };

  const formatDate = (value: string | null) => {
    if (!value) return "";
    const d = new Date(value);
    if (isNaN(d.getTime())) return "";

    // Display in dd/mm/yyyy format, using the stored local date (no extra offset)
    const day = d.getUTCDate().toString().padStart(2, "0");
    const month = (d.getUTCMonth() + 1).toString().padStart(2, "0");
    const year = d.getUTCFullYear();
    return `${day}/${month}/${year}`;
  };

  const formatDateTimeDisplay = (value: string | null) => {
    if (!value) return "--:--";
    const time = formatTime(value);
    const date = formatDate(value);
    return date ? `${time}, ${date}` : time;
  };

  const loadTodayAttendance = async () => {
    setIsLoading(true);
    try {
      // Backend: GET /api/web/attendance/staff/status (unencrypted web endpoint)
      const response = await api.get<{
        hasCheckedIn: boolean;
        hasCheckedOut: boolean;
        attendance: {
          checkInTime: string | null;
          checkOutTime: string | null;
          workHours: number | null;
        } | null;
      }>("/web/attendance/staff/status");

      const att = response.data.attendance;
      if (att) {
        setAttendance({
          checkInTime: att.checkInTime,
          checkOutTime: att.checkOutTime,
          workHours: att.workHours,
        });
      } else {
        setAttendance({ checkInTime: null, checkOutTime: null, workHours: null });
      }
    } catch (error) {
      console.error("Failed to load attendance status", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTodayAttendance();
  }, []);

  const handleMark = async (type: "IN" | "OUT") => {
    setIsMarking(true);
    try {
      const endpoint =
        type === "IN"
          ? "/web/attendance/staff/checkin"
          : "/web/attendance/staff/checkout";
      const locationData = await getBrowserLocation();
      // If browser location is unavailable (e.g. user denied permission),
      // still allow attendance marking with a fallback payload. The backend
      // schemas treat latitude/longitude/location as optional.
      const body: {
        latitude?: number;
        longitude?: number;
        location?: string;
      } = locationData
        ? {
            latitude: locationData.latitude,
            longitude: locationData.longitude,
            location: `Browser location (${locationData.latitude.toFixed(5)}, ${locationData.longitude.toFixed(5)})`,
          }
        : {
            // Match the mobile app's fallback label when location
            // services/permissions are not available.
            location: "Office_Location",
          };

      await api.post(endpoint, body);

      // Always reload today's attendance status from the canonical
      // /mobile/attendance/status endpoint, just like the mobile app
      // does via getTodayStatus. This ensures hasCheckedIn/hasCheckedOut
      // and times are in sync with the backend.
      await loadTodayAttendance();
    } catch (error) {
      console.error("Failed to mark attendance", error);
    } finally {
      setIsMarking(false);
    }
  };

  const checkInTime = formatDateTimeDisplay(attendance?.checkInTime ?? null);
  const checkOutTime = formatDateTimeDisplay(attendance?.checkOutTime ?? null);
  const workHours =
    attendance?.workHours != null ? `${attendance.workHours.toFixed(1)} hrs` : "--";

  const hasCheckedIn = attendance?.checkInTime != null;
  const hasCheckedOut = attendance?.checkOutTime != null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Attendance</h1>
          <p className="text-gray-600 mt-1 text-sm">
            Track your daily check-in and check-out times.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          leftIcon={RefreshCw}
          onClick={loadTodayAttendance}
          disabled={isLoading}
        >
          {isLoading ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      <div className="max-w-[640px]">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center ${
              hasCheckedIn ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"
            }`}
          >
            {hasCheckedIn ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">Today's Attendance</p>
            <p className="text-xs text-gray-500">
              {hasCheckedOut
                ? "You have completed your shift for today."
                : hasCheckedIn
                ? "Remember to check out at the end of your shift."
                : "Please check in to start your attendance for today."}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-2">
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Check In</p>
            <p className="mt-1 text-sm font-semibold text-gray-900">{checkInTime}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Check Out</p>
            <p className="mt-1 text-sm font-semibold text-gray-900">{checkOutTime}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Hours</p>
            <p className="mt-1 text-sm font-semibold text-gray-900">{workHours}</p>
          </div>
        </div>

          {!hasCheckedOut && (
            <div className="flex gap-3 mt-4">
              <Button
                variant="default"
                className="flex-1"
                leftIcon={LogIn}
                onClick={() => handleMark("IN")}
                disabled={isMarking || hasCheckedIn}
              >
                {hasCheckedIn ? "Checked In" : isMarking ? "Marking..." : "Check In"}
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                leftIcon={LogOut}
                onClick={() => handleMark("OUT")}
                disabled={isMarking || !hasCheckedIn}
              >
                {hasCheckedOut ? "Checked Out" : isMarking ? "Marking..." : "Check Out"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
