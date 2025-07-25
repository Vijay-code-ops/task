"use client";

import { useEffect, useState } from 'react';
import { useSignInWithEmailLink } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { SiteHeader } from '@/components/site-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Mail, KeyRound } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [signInWithEmailLink, user, loading, error] = useSignInWithEmailLink(auth);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const savedEmail = window.localStorage.getItem('emailForSignIn');
    if (savedEmail && window.location.href) {
      signInWithEmailLink(savedEmail, window.location.href);
    }
  }, [signInWithEmailLink]);

  useEffect(() => {
    if (user) {
      toast({
        title: "Signed In Successfully!",
        description: "Welcome back! Redirecting you to the dashboard...",
      });
      window.localStorage.removeItem('emailForSignIn');
      router.push('/dashboard');
    }
  }, [user, router, toast]);

   useEffect(() => {
    if (error) {
      toast({
        variant: "destructive",
        title: "Sign In Failed",
        description: error.message,
      });
    }
  }, [error, toast]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    try {
        await signInWithEmailLink(email, window.location.href);
        window.localStorage.setItem('emailForSignIn', email);
        toast({
            title: "Check your email",
            description: `A sign-in link has been sent to ${email}.`,
        });
    } catch(e: any) {
        toast({
            variant: "destructive",
            title: "Error sending link",
            description: e.message,
        });
    }
  };


  if (loading) {
    return (
        <div className="flex flex-col min-h-screen items-center justify-center">
            <Loader2 className="h-16 w-16 animate-spin text-primary" />
            <p className="mt-4 text-muted-foreground">Verifying your magic link...</p>
        </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><KeyRound /> Sign In</CardTitle>
            <CardDescription>
              Enter your email to receive a magic link to sign in.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignIn} className="space-y-4">
              <div className="space-y-2">
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2" />}
                Send Magic Link
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
