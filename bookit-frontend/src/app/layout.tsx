import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { getServerSession } from 'next-auth';
import { authOptions } from './api/auth/[...nextauth]/route';
import './globals.css';
import { Providers } from './providers';
import ClientLayout from '../components/layout/ClientLayout';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'BookIt - Your Travel Experience',
  description: 'Book amazing travel experiences with ease',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions);
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers session={session}>
          <ClientLayout>
            <div className="min-h-screen bg-gray-50">
              <main>{children}</main>
            </div>
          </ClientLayout>
        </Providers>
      </body>
    </html>
  );
}
