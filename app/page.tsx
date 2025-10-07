'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap, Users } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogin = async (role: 'student' | 'counselor') => {
    setLoading(true);
    try {
      const demoEmail = role === 'student' ? 'aisha@pal.ai' : 'rivera@pal.ai';

      const { data: users } = await supabase
        .from('users')
        .select('*')
        .eq('email', demoEmail)
        .maybeSingle();

      if (users) {
        localStorage.setItem('pal_user', JSON.stringify(users));
        toast.success(`Logged in as ${users.name}`);
        router.push(role === 'student' ? '/student' : '/counselor');
      } else {
        toast.error('Demo user not found');
      }
    } catch (error) {
      console.error(error);
      toast.error('Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-secondary">
      <div className="w-full max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            PAL AI
          </h1>
          <p className="text-xl text-muted-foreground">
            AI-Powered College Counseling Platform
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="border-border hover:border-primary/50 transition-all duration-300 cursor-pointer glow-gold hover:scale-[1.02]">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                <GraduationCap className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">Student Portal</CardTitle>
              <CardDescription className="text-base">
                Discover colleges, craft essays, and manage applications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-muted-foreground bg-secondary/50 p-4 rounded-xl">
                <p className="font-medium mb-2">Demo Account:</p>
                <p>Email: aisha@pal.ai</p>
                <p>Password: demo123</p>
              </div>
              <Button
                onClick={() => handleLogin('student')}
                disabled={loading}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 text-lg rounded-xl"
              >
                Enter as Student
              </Button>
            </CardContent>
          </Card>

          <Card className="border-border hover:border-primary/50 transition-all duration-300 cursor-pointer glow-gold hover:scale-[1.02]">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto mb-4 w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">Counselor Portal</CardTitle>
              <CardDescription className="text-base">
                Guide students, review essays, and track progress
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-muted-foreground bg-secondary/50 p-4 rounded-xl">
                <p className="font-medium mb-2">Demo Account:</p>
                <p>Email: rivera@pal.ai</p>
                <p>Password: demo123</p>
              </div>
              <Button
                onClick={() => handleLogin('counselor')}
                disabled={loading}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 text-lg rounded-xl"
              >
                Enter as Counselor
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12 text-center text-sm text-muted-foreground">
          <p>Built with Next.js, Supabase, and AI-powered insights</p>
        </div>
      </div>
    </div>
  );
}
