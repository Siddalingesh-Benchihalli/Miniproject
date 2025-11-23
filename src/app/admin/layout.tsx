
'use client';

import { useAuth } from '@/context/AppContext';
import { redirect } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import AdminLayout from '@/components/admin/AdminLayout';

export default function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, role, loading } = useAuth();

  useEffect(() => {
    if (!loading && (!user || role !== 'admin')) {
      redirect('/login');
    }
  }, [user, role, loading]);

  if (loading || !user || role !== 'admin') {
    return (
      <div className="flex min-h-screen w-full">
        <div className="hidden md:block w-64 bg-gray-100 dark:bg-gray-800 p-4">
            <Skeleton className="h-10 w-3/4 mb-8" />
            <div className="space-y-4">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
            </div>
        </div>
        <div className="flex-1 p-8">
            <Skeleton className="h-12 w-1/3 mb-4" />
            <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  return <AdminLayout>{children}</AdminLayout>;
}
