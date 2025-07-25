"use client";

import { useState } from 'react';
import { useSendSignInLinkToEmail } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { SiteHeader } from '@/components/site-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Mail, UserPlus } from 'lucide-react';
import Link from 'next/link';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [sendSignInLinkToEmail, sending, error] = useSendSignInLinkToEmail(auth);
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const actionCodeSettings = {
      url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:9003'}/login`,
      handleCodeInApp: true,
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    const success = await sendSignInLinkToEmail(email, actionCodeSettings);
    if (success) {
      window.localStorage.setItem('emailForSignIn', email);
      toast({
        title: "Check your email!",
        description: `We've sent a magic link to ${email} to complete your sign up.`,
      });
      setSubmitted(true);
    } else if (error) {
       toast({
        variant: "destructive",
        title: "Sign Up Failed",
        description: error.message,
      });
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><UserPlus /> Create an Account</CardTitle>
             <CardDescription>
                {submitted
                ? "Please check your inbox to continue."
                : "Enter your email to get started with a secure magic link."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {submitted ? (
                 <div className="text-center">
                    <Mail className="mx-auto h-12 w-12 text-primary" />
                    <h3 className="mt-4 text-lg font-medium">Link Sent!</h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                        A sign-in link has been sent to your email address. Click it to log in.
                    </p>
                 </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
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
                    <Button type="submit" className="w-full" disabled={sending}>
                        {sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2" />}
                        Sign Up with Email
                    </Button>
                </form>
            )}
             <p className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Sign In
              </Link>
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
