"use client";

import { useCallback, useRef, useState, ChangeEvent } from "react";
import Image from "next/image";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { Button } from "@/shared/ui/button/Button";
import { Input } from "@/shared/ui/input/Input";
import { BadgeInfo, Phone, MapPin, CheckCircle2, Camera } from "lucide-react";
import { api } from "@/shared/api/api";
import { fetchCurrentUserAsync } from "@/store/authSlice";
import Cropper, { Area } from "react-easy-crop";

export default function StaffProfilePage() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChanging, setIsChanging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isCropOpen, setIsCropOpen] = useState(false);

  const displayName = user?.name ?? "User";
  const email = user?.email ?? "user@example.com";
  const role = user?.role ?? "Employee";
  const phone = user?.phone ?? "N/A";
  const workLocation = (user as any)?.workLocation?.name ?? "N/A";
  const isActive = (user as any)?.isActive ?? true;

  // console.log("StaffProfilePage user:", user);
  // console.log(JSON.stringify(user, null, 2));

  const onChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newPassword) {
      window.alert("Please enter a password");
      return;
    }

    if (newPassword.length < 4) {
      window.alert("Password must be at least 4 characters");
      return;
    }

    if (!confirmPassword || newPassword !== confirmPassword) {
      window.alert("Passwords do not match");
      return;
    }

    setIsChanging(true);
    try {
      await api.axios.patch("/users/password", { newPassword });
      setNewPassword("");
      setConfirmPassword("");
      window.alert("Password changed successfully");
    } catch (error: any) {
      console.error("Failed to change password", error);
      const message =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        "Failed to change password";
      window.alert(message);
    } finally {
      setIsChanging(false);
    }
  };

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  })();

  const todayFormatted = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    month: "long",
    day: "2-digit",
    year: "numeric",
  }).format(new Date());

  const initial = displayName.trim().charAt(0).toUpperCase() || "U";

  const rawApiBaseUrl = process.env.NEXT_PUBLIC_API_URL!;
  const apiBaseUrl = rawApiBaseUrl.replace(/\/+$/, "");
  const uploadsBaseUrl = apiBaseUrl.endsWith("/api") ? apiBaseUrl.slice(0, -4) : apiBaseUrl;
  const imageUrl = user?.profileImagePath
    ? `${uploadsBaseUrl}/uploads/${user.profileImagePath.replace(/\\/g, "/")}`
    : null;

  const onCropComplete = useCallback((_: Area, croppedPixels: Area) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const handleAvatarClick = () => {
    if (fileInputRef.current && !isUploading) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCropSrc(reader.result);
        setIsCropOpen(true);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
      }
    };
    reader.readAsDataURL(file);
  };

  const getCroppedBlob = async (imageSrc: string, cropPixels: Area): Promise<Blob> => {
    const image = new window.Image();
    image.src = imageSrc;

    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
    });

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Failed to get canvas context");

    canvas.width = cropPixels.width;
    canvas.height = cropPixels.height;

    ctx.drawImage(
      image,
      cropPixels.x,
      cropPixels.y,
      cropPixels.width,
      cropPixels.height,
      0,
      0,
      cropPixels.width,
      cropPixels.height
    );

    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas is empty"));
      }, "image/jpeg", 0.9);
    });
  };

  const handleConfirmCrop = async () => {
    if (!cropSrc || !croppedAreaPixels) return;

    try {
      setIsUploading(true);
      const blob = await getCroppedBlob(cropSrc, croppedAreaPixels);
      const formData = new FormData();
      formData.append("image", blob, "avatar.jpg");

      await api.axios.post("/users/profile-picture", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      await dispatch(fetchCurrentUserAsync());
      setIsCropOpen(false);
      setCropSrc(null);
    } catch (error) {
      console.error("Failed to upload cropped profile picture", error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {isCropOpen && cropSrc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-4 flex flex-col gap-4">
            <div className="relative w-full h-64 bg-black/80 rounded-lg overflow-hidden">
              <Cropper
                image={cropSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <input
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="flex-1"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsCropOpen(false);
                  setCropSrc(null);
                }}
                disabled={isUploading}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleConfirmCrop}
                isLoading={isUploading}
                disabled={isUploading}
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}
      {/* Greeting card */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <p className="text-sm text-gray-500">{greeting}</p>
        <h1 className="mt-1 text-2xl font-semibold text-gray-900">{displayName}</h1>
        <p className="mt-1 text-sm text-gray-600">{role}</p>
        <p className="mt-2 text-xs text-gray-500">{todayFormatted}</p>
      </section>

      {/* Profile header */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col sm:flex-row items-center gap-6">
        <button
          type="button"
          onClick={handleAvatarClick}
          disabled={isUploading}
          className="relative flex items-center justify-center w-24 h-24 rounded-full bg-blue-600 text-white text-3xl font-bold overflow-hidden focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={displayName}
              fill
              sizes="96px"
              className="object-cover"
            />
          ) : (
            initial
          )}
          {/* <span className="absolute bottom-0 right-0 mb-1 mr-1 inline-flex items-center justify-center rounded-full bg-black/60 p-1 z-10">
            <Camera className="w-3.5 h-3.5 text-white" />
          </span> */}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        <div className="space-y-1 text-center sm:text-left">
          <p className="text-base font-semibold text-gray-900">{email}</p>
          <p className="text-sm text-gray-600">Phone: {phone}</p>
        </div>
      </section>

      {/* Details */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="divide-y divide-gray-100">
          <div className="flex items-start gap-4 px-6 py-4">
            <div className="w-8 flex justify-center pt-1 text-gray-400">
              <BadgeInfo className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Role</p>
              <p className="text-sm text-gray-600">{role}</p>
            </div>
          </div>
          <div className="flex items-start gap-4 px-6 py-4">
            <div className="w-8 flex justify-center pt-1 text-gray-400">
              <Phone className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Phone</p>
              <p className="text-sm text-gray-600">{phone}</p>
            </div>
          </div>
          <div className="flex items-start gap-4 px-6 py-4">
            <div className="w-8 flex justify-center pt-1 text-gray-400">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Work Location</p>
              <p className="text-sm text-gray-600">{workLocation}</p>
            </div>
          </div>
          <div className="flex items-start gap-4 px-6 py-4">
            <div className="w-8 flex justify-center pt-1 text-gray-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="flex-1 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">Status</p>
                <p className="text-sm text-gray-600">{isActive ? "Active" : "Inactive"}</p>
              </div>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  isActive ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                }`}
              >
                {isActive ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Actions: Change password */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Change Password</h2>
        <form onSubmit={onChangePassword} className="space-y-4 max-w-md">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">New Password</label>
            <Input
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Confirm Password</label>
            <Input
              type="password"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <div className="pt-2">
            <Button type="submit" disabled={isChanging} isLoading={isChanging}>
              {isChanging ? "Updating..." : "Update Password"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
