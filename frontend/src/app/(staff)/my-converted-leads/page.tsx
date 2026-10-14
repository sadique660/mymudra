"use client";

import { useEffect, useState } from "react";
import { Button } from "@/shared/ui/button/Button";
import { RefreshCw, Star, TrendingUp } from "lucide-react";
import { api } from "@/shared/api/api";

interface ConversionStats {
  conversions: {
    lifetime: number;
    thisMonth: number;
    today: number;
    last7Days: number;
    last15Days: number;
    last30Days: number;
    last3Months: number;
    last6Months: number;
    thisYear: number;
  };
  userName?: string;
}

export default function MyConvertedLeadsPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<ConversionStats | null>(null);

  const loadStats = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get<{
        userId: string;
        userName?: string;
        conversions: {
          lifetime: number;
          thisMonth: number;
          today: number;
          last7Days: number;
          last15Days: number;
          last30Days: number;
          last3Months: number;
          last6Months: number;
          thisYear: number;
        };
      }>("/mobile/leads/my-conversion-stats");

      setStats({
        conversions: response.data.conversions,
        userName: response.data.userName,
      });
    } catch (err: any) {
      console.error("Failed to load conversion stats", err);
      const message =
        err?.response?.data?.error || err?.message || "Failed to load conversion stats.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-start gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">My Converted Leads</h1>
          <p className="text-gray-600 mt-1 text-sm">
            Overview of your successful lead conversions.
          </p>
          {stats?.userName && (
            <p className="text-gray-500 mt-0.5 text-xs">For: {stats.userName}</p>
          )}
        </div>

        <Button
          variant="outline"
          leftIcon={RefreshCw}
          onClick={loadStats}
          disabled={isLoading}
        >
          {isLoading ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      {error && (
        <div className="text-sm text-red-600 border border-red-200 bg-red-50 rounded-md px-3 py-2">
          {error}
        </div>
      )}

      {/* Summary cards: conversions */}
      <div className="grid grid-cols-1 lg:grid-cols-1 gap-5">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex gap-4">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
            <Star className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <p className="text-[18px] font-semibold text-amber-700">
                  Converted Leads
                </p>
                <p className="mt-1 text-[18px] font-bold text-gray-900">
                  {stats?.conversions?.lifetime ?? (isLoading ? "-" : "0")}
                </p>
              </div>
              <div className="text-right text-xs text-gray-500">
                <p className="text-[16px] font-semibold text-gray-700">This Month</p>
                <p className="text-[16px] font-semibold text-amber-700">
                  {stats?.conversions?.thisMonth ?? (isLoading ? "-" : "0")}
                </p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[14px] text-gray-700">
              <div>
                <p className="font-medium text-gray-700">Today</p>
                <p>{stats?.conversions?.today ?? (isLoading ? "-" : "0")}</p>
              </div>
              <div>
                <p className="font-medium text-gray-700">Past 7 days</p>
                <p>{stats?.conversions?.last7Days ?? (isLoading ? "-" : "0")}</p>
              </div>
              <div>
                <p className="font-medium text-gray-700">Past 15 days</p>
                <p>{stats?.conversions?.last15Days ?? (isLoading ? "-" : "0")}</p>
              </div>
              <div>
                <p className="font-medium text-gray-700">Past 30 days</p>
                <p>{stats?.conversions?.last30Days ?? (isLoading ? "-" : "0")}</p>
              </div>
              <div>
                <p className="font-medium text-gray-700">Past 3 months</p>
                <p>{stats?.conversions?.last3Months ?? (isLoading ? "-" : "0")}</p>
              </div>
              <div>
                <p className="font-medium text-gray-700">Past 6 months</p>
                <p>{stats?.conversions?.last6Months ?? (isLoading ? "-" : "0")}</p>
              </div>
              <div>
                <p className="font-medium text-gray-700">This year</p>
                <p>{stats?.conversions?.thisYear ?? (isLoading ? "-" : "0")}</p>
              </div>
              <div>
                <p className="font-medium text-gray-700">Lifetime</p>
                <p>{stats?.conversions?.lifetime ?? (isLoading ? "-" : "0")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
