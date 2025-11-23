'use client';

import FraudDetector from '@/components/admin/FraudDetector';
import AppShell from '@/components/layout/AppShell';

export default function FraudDetectorPage() {
  return (
    <AppShell>
        <div className="container mx-auto py-8 px-4">
            <div className="max-w-md mx-auto">
                <FraudDetector />
            </div>
        </div>
    </AppShell>
  );
}
