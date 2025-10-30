'use client';

import dynamic from 'next/dynamic';
import { Header } from './Header';

const RemoveExtensionAttributes = dynamic(
  () => import('../common/RemoveExtensionAttributes'),
  { ssr: false }
);

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <RemoveExtensionAttributes />
      <Header />
      <main className="min-h-[calc(100vh-80px)]">
        {children}
      </main>
    </>
  );
}
