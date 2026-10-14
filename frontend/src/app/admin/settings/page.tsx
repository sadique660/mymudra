'use client';

import { PasswordUpdate } from '@/features/settings/PasswordUpdate';

export default function SettingsPage() {
  return (
    <div className="container mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <PasswordUpdate />
    </div>
  );
}
