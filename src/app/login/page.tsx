
'use client';

import AuthForm from '@/components/auth/AuthForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Vote } from 'lucide-react';
import { useAuth } from '@/context/AppContext';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

export default function LoginPage() {
    const { user, role, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && user) {
            router.push(role === 'admin' ? '/admin/dashboard' : '/dashboard');
        }
    }, [user, role, router, loading]);

    if (loading || user) {
        return (
            <div className="flex min-h-screen w-full items-center justify-center bg-background px-4">
                <div className="w-full max-w-md space-y-8">
                    <div className="flex flex-col items-center justify-center gap-4 text-primary">
                        <Skeleton className="h-16 w-16 rounded-full" />
                        <Skeleton className="h-12 w-48" />
                        <Skeleton className="h-6 w-64" />
                    </div>
                    <Card className="shadow-2xl">
                        <CardHeader className="text-center space-y-4">
                            <Skeleton className="h-8 w-3/4 mx-auto" />
                            <Skeleton className="h-4 w-1/2 mx-auto" />
                        </CardHeader>
                        <CardContent className="space-y-6 pt-6">
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-20" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                             <Skeleton className="h-10 w-full" />
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center justify-center gap-4 mb-8 text-primary">
          <Vote className="h-16 w-16" />
          <h1 className="text-5xl font-headline font-bold">VoteChain</h1>
          <p className="text-center text-muted-foreground">Decentralized and Transparent Voting</p>
        </div>
        <Card className="shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-headline">Welcome</CardTitle>
            <CardDescription>Login or register to continue.</CardDescription>
          </CardHeader>
          <CardContent>
            <AuthForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
