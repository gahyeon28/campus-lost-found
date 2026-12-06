'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RequireAuth } from '@/components/AuthProvider';
import AlertForm from '@/components/AlertForm';
import WatchList from '@/components/WatchList';

export default function Page() {
  const router = useRouter();
  const [saved, setSaved] = useState(0);
  return (
    <div className="modal-overlay">
      <RequireAuth>
        <AlertForm onClose={() => router.back()} onSaved={() => setSaved((n) => n + 1)} />
        <WatchList reloadKey={saved} />
      </RequireAuth>
    </div>
  );
}
