'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/lib/supabase';
import { School, FileText, Trophy, Calendar, TrendingUp, CircleAlert as AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function StudentDashboard() {
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({
    colleges: 0,
    essays: 0,
    activities: 0,
    deadlines: 0,
  });

  useEffect(() => {
    const userData = localStorage.getItem('pal_user');
    if (userData) {
      const parsed = JSON.parse(userData);
      setUser(parsed);
      loadStats(parsed.id);
    }
  }, []);

  const loadStats = async (userId: string) => {
    const { data: lists } = await supabase
      .from('student_college_lists')
      .select('id')
      .eq('student_id', userId);

    let collegeCount = 0;
    if (lists && lists.length > 0) {
      const { data: items } = await supabase
        .from('list_items')
        .select('id')
        .eq('list_id', lists[0].id);
      collegeCount = items?.length || 0;
    }

    const { data: essays } = await supabase
      .from('essays')
      .select('id')
      .eq('student_id', userId);

    const { data: activities } = await supabase
      .from('activities')
      .select('id')
      .eq('student_id', userId);

    const { data: deadlines } = await supabase
      .from('deadlines')
      .select('id')
      .eq('student_id', userId)
      .eq('status', 'Upcoming');

    setStats({
      colleges: collegeCount,
      essays: essays?.length || 0,
      activities: activities?.length || 0,
      deadlines: deadlines?.length || 0,
    });
  };

  const overviewCards = [
    {
      title: 'College List',
      value: stats.colleges,
      target: 24,
      icon: School,
      href: '/student/college-list',
      color: 'text-blue-500',
    },
    {
      title: 'Essays',
      value: stats.essays,
      target: 8,
      icon: FileText,
      href: '/student/essays',
      color: 'text-green-500',
    },
    {
      title: 'Activities',
      value: stats.activities,
      target: 10,
      icon: Trophy,
      href: '/student/activities',
      color: 'text-yellow-500',
    },
    {
      title: 'Upcoming Deadlines',
      value: stats.deadlines,
      target: 0,
      icon: Calendar,
      href: '/student/submissions',
      color: 'text-red-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name?.split(' ')[0]}</h1>
        <p className="text-muted-foreground">
          Here's your college application progress
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {overviewCards.map((card) => {
          const Icon = card.icon;
          const progress = card.target > 0 ? (card.value / card.target) * 100 : 0;
          return (
            <Link key={card.title} href={card.href}>
              <Card className="hover:border-primary/50 transition-all cursor-pointer">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Icon className={`w-5 h-5 ${card.color}`} />
                    <Badge variant="outline" className="text-xs">
                      {card.value}/{card.target}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold mb-2">{card.value}</p>
                  <p className="text-sm text-muted-foreground mb-2">{card.title}</p>
                  {card.target > 0 && progress > 0 && (
                    <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${Math.min(100, progress)}%` }}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/student/college-list">
              <Button variant="outline" className="w-full justify-start">
                Build Your College List
              </Button>
            </Link>
            <Link href="/student/essays">
              <Button variant="outline" className="w-full justify-start">
                Start an Essay
              </Button>
            </Link>
            <Link href="/student/activities">
              <Button variant="outline" className="w-full justify-start">
                Add Activities
              </Button>
            </Link>
            <Link href="/student/aid">
              <Button variant="outline" className="w-full justify-start">
                Explore Financial Aid
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-500" />
              Upcoming Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.colleges === 0 && (
              <div className="flex items-start gap-3 p-3 bg-secondary/50 rounded-lg mb-2">
                <School className="w-4 h-4 mt-0.5 text-primary" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Create your college list</p>
                  <p className="text-xs text-muted-foreground">
                    Use AI to find your best-fit schools
                  </p>
                </div>
              </div>
            )}
            {stats.essays === 0 && (
              <div className="flex items-start gap-3 p-3 bg-secondary/50 rounded-lg mb-2">
                <FileText className="w-4 h-4 mt-0.5 text-primary" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Start your personal statement</p>
                  <p className="text-xs text-muted-foreground">
                    Get AI-powered topic suggestions
                  </p>
                </div>
              </div>
            )}
            {stats.activities === 0 && (
              <div className="flex items-start gap-3 p-3 bg-secondary/50 rounded-lg">
                <Trophy className="w-4 h-4 mt-0.5 text-primary" />
                <div className="flex-1">
                  <p className="text-sm font-medium">List your activities</p>
                  <p className="text-xs text-muted-foreground">
                    Highlight your achievements and impact
                  </p>
                </div>
              </div>
            )}
            {stats.colleges > 0 && stats.essays > 0 && stats.activities > 0 && (
              <p className="text-sm text-muted-foreground">
                Great progress! Keep working on your applications.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
