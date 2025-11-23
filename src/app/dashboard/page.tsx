
'use client';

import AppShell from '@/components/layout/AppShell';
import VoterDashboard from '@/components/voter/VoterDashboard';
import { useAuth } from '@/context/AppContext';
import { redirect } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { User } from 'lucide-react';

export default function DashboardPage() {
  const { user, role, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      redirect('/login');
    }
    // Redirect admin to their own dashboard
    if (user && role === 'admin') {
      redirect('/admin/dashboard');
    }
  }, [user, role, loading]);

  if (loading || !user || role !== 'voter') {
    return (
      <AppShell>
        <div className="container py-8 px-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Skeleton */}
                <div className="lg:col-span-1">
                    <div className="p-4 space-y-4 border rounded-lg">
                        <Skeleton className="h-32 w-32 rounded-full mx-auto" />
                        <Skeleton className="h-8 w-3/4 mx-auto" />
                        <Skeleton className="h-6 w-1/2 mx-auto" />
                        <div className="space-y-4 pt-4">
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-8 w-full" />
                        </div>
                    </div>
                </div>
                {/* Right Skeleton */}
                <div className="lg:col-span-2 space-y-8">
                     <div>
                        <Skeleton className="h-10 w-1/3 mb-2" />
                        <Skeleton className="h-6 w-2/3" />
                    </div>
                    <div className="space-y-4">
                         <Skeleton className="h-16 w-full" />
                         <Skeleton className="h-16 w-full" />
                    </div>
                </div>
            </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <VoterDashboard />
    </AppShell>
  );
}
