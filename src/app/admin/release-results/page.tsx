'use client';

import ReleaseResults from '@/components/admin/ReleaseResults';
import AppShell from '@/components/layout/AppShell';

export default function ReleaseResultsPage() {
  return (
    <AppShell>
        <div className="container mx-auto py-8 px-4">
            <div className="max-w-md mx-auto">
                <ReleaseResults />
            </div>
        </div>
    </AppShell>
  );
}
