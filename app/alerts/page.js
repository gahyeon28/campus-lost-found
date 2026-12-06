'use client';
import { useState } from 'react';
import { RequireAuth } from '@/components/AuthProvider';
import AlertForm from '@/components/AlertForm';
import WatchList from '@/components/WatchList';

function Alerts() {
  const [saved, setSaved] = useState(0);
  return (
    <>
      <AlertForm onSaved={() => setSaved((n) => n + 1)} />
      <WatchList reloadKey={saved} />
    </>
  );
}

export default function Page() {
  return <RequireAuth><Alerts /></RequireAuth>;
}
