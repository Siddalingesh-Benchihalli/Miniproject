
"use client";

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useAuth } from '@/context/AppContext';
import { useToast } from '@/hooks/use-toast';
import { Loader2, User, Shield } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import FaceCapture from './FaceCapture';

const loginSchema = z.object({
  identifier: z.string().min(1, { message: 'Please enter your ID.' }),
  faceAuthPhoto: z.string().optional(),
});

const adminRegisterSchema = z.object({
    adminId: z.string().min(1, { message: "Admin ID is required." }),
    email: z.string().email({ message: 'Please enter a valid email.' }),
    mobileNo: z.string().min(10, { message: 'Mobile number must be at least 10 digits.' }),
});

export default function AuthForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [view, setView] = useState<'login' | 'register'>('login');
  const [isAdmin, setIsAdmin] = useState(false);
  const { login, findUserByVoterId, register } = useAuth();
  const { toast } = useToast();
  const [isFaceAuthDialogOpen, setIsFaceAuthDialogOpen] = useState(false);
  const [pendingIdentifier, setPendingIdentifier] = useState<string | null>(null);

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '' },
  });

  const registerForm = useForm<z.infer<typeof adminRegisterSchema>>({
    resolver: zodResolver(adminRegisterSchema),
    defaultValues: { adminId: '', email: '', mobileNo: '' },
  });

  const onLoginSubmit = async (values: z.infer<typeof loginSchema>) => {
    setIsSubmitting(true);
    const { identifier } = values;
    const role = isAdmin ? 'admin' : 'voter';

    if (role === 'admin') {
        const success = login(identifier, 'admin');
        if (!success) {
            toast({
                title: 'Login Failed',
                description: 'No admin found with this ID.',
                variant: 'destructive',
            });
        }
        setIsSubmitting(false);
        return;
    }

    const userExists = findUserByVoterId(identifier, 'voter');

    if (userExists) {
        if (!userExists.profilePhotoUrl) {
            toast({
                title: 'Login Failed',
                description: 'Face authentication is not set up for this account. Please contact an administrator.',
                variant: 'destructive',
            });
            setIsSubmitting(false);
            return;
        }
        setPendingIdentifier(identifier);
        setIsFaceAuthDialogOpen(true);
    } else {
        toast({
            title: 'Login Failed',
            description: 'No voter found with this ID.',
            variant: 'destructive',
        });
        setIsSubmitting(false);
    }
  };
  
  const onFaceLogin = (imageDataUrl: string) => {
    setIsFaceAuthDialogOpen(false);
    if (!pendingIdentifier) {
        setIsSubmitting(false);
        return;
    };
    
    loginForm.setValue('faceAuthPhoto', imageDataUrl);

    toast({ title: 'Scanning...', description: 'Authenticating your face. Please wait.' });

    setTimeout(() => {
        const user = findUserByVoterId(pendingIdentifier, 'voter');
        if (user && user.profilePhotoUrl) {
            const success = login(pendingIdentifier, 'voter');
            if (success) {
                toast({
                    title: 'Authentication Successful',
                    description: 'Welcome back!',
                });
            }
        } else {
             toast({
                title: 'Authentication Failed',
                description: 'Could not verify your identity. The face did not match.',
                variant: 'destructive',
            });
        }
        setIsSubmitting(false);
        setPendingIdentifier(null);
    }, 2000);
  }

  const onRegisterSubmit = async (values: z.infer<typeof adminRegisterSchema>) => {
    setIsSubmitting(true);
    const success = register(values, 'admin');
    if (!success) {
        toast({
            title: 'Registration Failed',
            description: 'An admin with these details already exists.',
            variant: 'destructive',
        });
    } else {
        toast({
            title: 'Registration Successful',
            description: 'New admin account created. You can now log in.',
        });
        setView('login');
    }
    setIsSubmitting(false);
  };

  const renderLogin = () => (
    <Form {...loginForm}>
      <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-6 pt-4">
        <FormField
          control={loginForm.control}
          name="identifier"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{isAdmin ? 'Admin ID' : 'Voter ID'}</FormLabel>
              <FormControl>
                <Input placeholder={`Enter your ${isAdmin ? 'Admin ID' : 'Voter ID'}`} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isAdmin ? 'Login' : 'Continue to Face Authentication'}
        </Button>
      </form>
    </Form>
  );

  return (
    <>
      <Tabs value={view} onValueChange={(v) => {
          setView(v as 'login' | 'register');
          setIsAdmin(v === 'register' ? true : isAdmin);
      }} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="login">Login</TabsTrigger>
          <TabsTrigger value="register" onClick={() => setIsAdmin(true)}>Register Admin</TabsTrigger>
        </TabsList>
        
        <TabsContent value="login" className="pt-4">
          <div className="flex items-center space-x-2 my-6 justify-center">
            <User className={isAdmin ? 'text-muted-foreground' : 'text-primary'} />
            <Switch
              id="role-switch"
              checked={isAdmin}
              onCheckedChange={setIsAdmin}
              aria-label="Switch between Voter and Admin role"
            />
            <Shield className={isAdmin ? 'text-primary' : 'text-muted-foreground'} />
          </div>
          {renderLogin()}
        </TabsContent>
        <TabsContent value="register">
          <p className="text-sm text-muted-foreground text-center my-4">Only administrators can register new admin accounts.</p>
          <Form {...registerForm}>
            <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-6">
                  <>
                      <FormField
                          control={registerForm.control}
                          name="adminId"
                          render={({ field }) => (
                              <FormItem>
                              <FormLabel>Admin ID</FormLabel>
                              <FormControl>
                                  <Input placeholder="Enter a unique Admin ID" {...field} />
                              </FormControl>
                              <FormMessage />
                              </FormItem>
                          )}
                      />
                      <FormField
                          control={registerForm.control}
                          name="email"
                          render={({ field }) => (
                              <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                  <Input placeholder="admin@example.com" {...field} />
                              </FormControl>
                              <FormMessage />
                              </FormItem>
                          )}
                      />
                      <FormField
                          control={registerForm.control}
                          name="mobileNo"
                          render={({ field }) => (
                              <FormItem>
                              <FormLabel>Mobile Number</FormLabel>
                              <FormControl>
                                  <Input placeholder="10-digit mobile number with country code" {...field} />
                              </FormControl>
                              <FormMessage />
                              </FormItem>
                          )}
                      />
                  </>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Register as Admin
              </Button>
            </form>
          </Form>
        </TabsContent>
      </Tabs>
      <Dialog open={isFaceAuthDialogOpen} onOpenChange={(isOpen) => {
          setIsFaceAuthDialogOpen(isOpen);
          if (!isOpen) {
            setIsSubmitting(false);
          }
      }}>
          <DialogContent>
                <DialogHeader>
                  <DialogTitle>Face Authentication</DialogTitle>
                </DialogHeader>
                <p className="text-sm text-muted-foreground">Please position your face in the center of the frame to log in.</p>
                <FaceCapture onCapture={onFaceLogin} />
          </DialogContent>
      </Dialog>
    </>
  );
}
