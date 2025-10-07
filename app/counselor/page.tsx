'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase';
import { Users, FileText, CircleAlert as AlertCircle, CircleCheck as CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default function CounselorDashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    essaysInReview: 0,
    upcomingDeadlines: 0,
    activitiesNeedingReview: 0,
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    const { data: students } = await supabase
      .from('users')
      .select('id')
      .eq('role', 'student');

    const { data: essays } = await supabase
      .from('essays')
      .select('id, title, student_id, updated_at, users!inner(name)')
      .eq('status', 'Review')
      .order('updated_at', { ascending: false })
      .limit(5);

    const { data: deadlines } = await supabase
      .from('deadlines')
      .select('id')
      .eq('status', 'Upcoming')
      .gte('due_at', new Date().toISOString())
      .lte('due_at', new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString());

    setStats({
      totalStudents: students?.length || 0,
      essaysInReview: essays?.length || 0,
      upcomingDeadlines: deadlines?.length || 0,
      activitiesNeedingReview: 0,
    });

    setRecentActivity(essays || []);
  };

  const statusCards = [
    {
      title: 'Total Students',
      value: stats.totalStudents,
      icon: Users,
      color: 'text-blue-500',
      href: '/counselor/students',
    },
    {
      title: 'Essays in Review',
      value: stats.essaysInReview,
      icon: FileText,
      color: 'text-yellow-500',
      href: '/counselor/students',
    },
    {
      title: 'Upcoming Deadlines',
      value: stats.upcomingDeadlines,
      icon: Clock,
      color: 'text-red-500',
      href: '/counselor/reports',
    },
    {
      title: 'Activities to Review',
      value: stats.activitiesNeedingReview,
      icon: TrendingUp,
      color: 'text-green-500',
      href: '/counselor/students',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Command Center</h1>
        <p className="text-muted-foreground">
          Overview of student progress and pending tasks
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statusCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.title} href={card.href}>
              <Card className="hover:border-primary/50 transition-all cursor-pointer">
                <CardHeader className="pb-3">
                  <Icon className={`w-5 h-5 ${card.color} mb-2`} />
                  <p className="text-sm text-muted-foreground">{card.title}</p>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{card.value}</p>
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
              <AlertCircle className="w-5 h-5 text-yellow-500" />
              Needs Attention
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentActivity.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">
                  All caught up! No items need immediate attention.
                </p>
              </div>
            ) : (
              recentActivity.map((item: any) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 p-3 bg-secondary/50 rounded-lg"
                >
                  <FileText className="w-4 h-4 mt-0.5 text-primary" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.users?.name} • Essay ready for review
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Review
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/counselor/students">
              <Button variant="outline" className="w-full justify-start">
                View All Students
              </Button>
            </Link>
            <Link href="/counselor/reports">
              <Button variant="outline" className="w-full justify-start">
                Generate Reports
              </Button>
            </Link>
            <Button variant="outline" className="w-full justify-start" disabled>
              Send Announcements
            </Button>
            <Button variant="outline" className="w-full justify-start" disabled>
              Schedule Meetings
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Student Progress Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
              <div>
                <p className="font-medium">Aisha Patel</p>
                <p className="text-sm text-muted-foreground">
                  College list generated, essays in progress
                </p>
              </div>
              <Badge className="bg-green-500/10 text-green-500">On Track</Badge>
            </div>
            <p className="text-sm text-muted-foreground text-center py-4">
              More students will appear here as they join the platform
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
