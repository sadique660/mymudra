"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { StaffLoginForm } from "@/features/auth/StaffLoginForm";
import { useAppDispatch } from "@/store/hooks";
import { fetchCurrentUserAsync, logout } from "@/store/authSlice";

export default function ClientLoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [isValidating, setIsValidating] = useState(true);

  useEffect(() => {
    const validateTokenAndRedirect = async () => {
      try {
        // Only consider staff auth data on the staff login page
        const authData = localStorage.getItem("staff_auth_data");
        if (!authData) {
          setIsValidating(false);
          return;
        }

        const parsed = JSON.parse(authData);
        const accessToken = parsed?.accessToken;
        const expiresAt = parsed?.expiresAt;

        if (!accessToken || !expiresAt || expiresAt <= Date.now()) {
          dispatch(logout());
          setIsValidating(false);
          return;
        }

        const result = await dispatch(fetchCurrentUserAsync());

        if (fetchCurrentUserAsync.fulfilled.match(result)) {
          const user = result.payload;

          const isAdmin = user.role === "ADMIN" || user.roles?.includes("ADMIN");
          const isStaff =
            user.role === "SUPERVISOR" ||
            user.role === "TELECALLER" ||
            user.role === "SENIOR" ||
            user.role === "FIELD_AGENT" ||
            user.roles?.some((r: string) =>
              ["SUPERVISOR", "TELECALLER", "SENIOR", "FIELD_AGENT"].includes(r),
            );

          if (isStaff && !isAdmin) {
            router.replace("/assigned-leads");
            return;
          }

          if (isAdmin) {
            // If an admin token is present on the staff login page, clear it and stay here
            dispatch(logout());
            return;
          }
        } else {
          dispatch(logout());
        }
      } catch (error) {
        console.error("Staff token validation error:", error);
        dispatch(logout());
      } finally {
        setIsValidating(false);
      }
    };

    validateTokenAndRedirect();
  }, [router, dispatch]);

  if (isValidating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Verifying credentials...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <StaffLoginForm />
    </div>
  );
}
