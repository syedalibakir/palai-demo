'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { supabase } from '@/lib/supabase';
import { mockAI } from '@/lib/mock-ai';
import { toast } from 'sonner';
import { Trophy, Plus, TrendingUp, Clock, Calendar } from 'lucide-react';

type Activity = {
  id: string;
  title: string;
  role: string;
  start_date: string;
  end_date: string | null;
  hours_per_week: number;
  impact: any;
  significance_score: number;
};

export default function ActivitiesPage() {
  const [user, setUser] = useState<any>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newActivity, setNewActivity] = useState({
    title: '',
    role: '',
    start_date: '',
    end_date: '',
    hours_per_week: 5,
    impact: { description: '', awards: [], people_impacted: 0 },
  });

  useEffect(() => {
    const userData = localStorage.getItem('pal_user');
    if (userData) {
      const parsed = JSON.parse(userData);
      setUser(parsed);
      loadActivities(parsed.id);
    }
  }, []);

  const loadActivities = async (userId: string) => {
    const { data } = await supabase
      .from('activities')
      .select('*')
      .eq('student_id', userId)
      .order('significance_score', { ascending: false });

    setActivities(data || []);
  };

  const handleCreate = async () => {
    if (!newActivity.title || !newActivity.role) {
      toast.error('Please fill in required fields');
      return;
    }

    setLoading(true);
    try {
      const score = await mockAI.impactCalculator({
        ...newActivity,
        hours_per_week: newActivity.hours_per_week,
      });

      const { data, error } = await supabase
        .from('activities')
        .insert({
          student_id: user.id,
          title: newActivity.title,
          role: newActivity.role,
          start_date: newActivity.start_date,
          end_date: newActivity.end_date || null,
          hours_per_week: newActivity.hours_per_week,
          impact: newActivity.impact,
          significance_score: score,
        })
        .select()
        .single();

      if (data) {
        setActivities([data, ...activities]);
        setShowDialog(false);
        setNewActivity({
          title: '',
          role: '',
          start_date: '',
          end_date: '',
          hours_per_week: 5,
          impact: { description: '', awards: [], people_impacted: 0 },
        });
        toast.success('Activity added!');
      }
    } catch (error) {
      toast.error('Failed to add activity');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-blue-500';
    if (score >= 40) return 'text-yellow-500';
    return 'text-orange-500';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Activities</h1>
          <p className="text-muted-foreground">
            Showcase your extracurricular involvement and achievements
          </p>
        </div>
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Add Activity
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Activity</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Activity Name *</Label>
                <Input
                  value={newActivity.title}
                  onChange={(e) =>
                    setNewActivity({ ...newActivity, title: e.target.value })
                  }
                  placeholder="e.g., Debate Club, Volunteer Tutoring"
                />
              </div>
              <div className="space-y-2">
                <Label>Your Role *</Label>
                <Input
                  value={newActivity.role}
                  onChange={(e) =>
                    setNewActivity({ ...newActivity, role: e.target.value })
                  }
                  placeholder="e.g., President, Member, Founder"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input
                    type="date"
                    value={newActivity.start_date}
                    onChange={(e) =>
                      setNewActivity({ ...newActivity, start_date: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>End Date (optional)</Label>
                  <Input
                    type="date"
                    value={newActivity.end_date}
                    onChange={(e) =>
                      setNewActivity({ ...newActivity, end_date: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Hours per Week</Label>
                <Input
                  type="number"
                  value={newActivity.hours_per_week}
                  onChange={(e) =>
                    setNewActivity({
                      ...newActivity,
                      hours_per_week: parseInt(e.target.value) || 0,
                    })
                  }
                  min="1"
                  max="40"
                />
              </div>
              <div className="space-y-2">
                <Label>Impact & Achievements</Label>
                <Textarea
                  value={newActivity.impact.description}
                  onChange={(e) =>
                    setNewActivity({
                      ...newActivity,
                      impact: { ...newActivity.impact, description: e.target.value },
                    })
                  }
                  placeholder="Describe your accomplishments, leadership, and impact..."
                  rows={4}
                />
              </div>
              <Button onClick={handleCreate} disabled={loading} className="w-full">
                Add Activity
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {activities.length === 0 ? (
        <Card>
          <CardContent className="pt-12 pb-12 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-2">No activities yet</h3>
            <p className="text-muted-foreground mb-6">
              Start building your activity list to showcase your achievements
            </p>
            <Button onClick={() => setShowDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Activity
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {activities.map((activity) => (
            <Card key={activity.id} className="hover:border-primary/50 transition-all">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold">{activity.title}</h3>
                      <Badge variant="outline">{activity.role}</Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(activity.start_date).getFullYear()}
                        {activity.end_date
                          ? ` - ${new Date(activity.end_date).getFullYear()}`
                          : ' - Present'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {activity.hours_per_week} hrs/week
                      </span>
                    </div>
                    {activity.impact?.description && (
                      <p className="text-sm text-muted-foreground">
                        {activity.impact.description}
                      </p>
                    )}
                  </div>
                  <div className="text-center">
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                      <span className={`text-2xl font-bold ${getScoreColor(activity.significance_score)}`}>
                        {Math.round(activity.significance_score)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <TrendingUp className="w-3 h-3" />
                      Impact Score
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
