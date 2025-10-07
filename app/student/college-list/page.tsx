'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { supabase } from '@/lib/supabase';
import { mockAI } from '@/lib/mock-ai';
import { toast } from 'sonner';
import {
  Sparkles,
  Brain,
  School,
  MapPin,
  DollarSign,
  TrendingUp,
  Heart,
} from 'lucide-react';

type College = {
  id: string;
  name: string;
  location: string;
  selectivity: string;
  majors: string[];
  culture_tags: string[];
  acceptance_rate: number;
  cost_band?: string;
};

type ListItem = {
  college: College;
  fitScore: number;
  band: string;
  whyHere: string;
};

export default function CollegeListPage() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [colleges, setColleges] = useState<College[]>([]);
  const [generatedList, setGeneratedList] = useState<ListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'start' | 'generating' | 'results'>('start');
  const [distribution, setDistribution] = useState({
    safety: 6,
    match: 10,
    reach: 6,
    lottery: 2,
  });

  useEffect(() => {
    const userData = localStorage.getItem('pal_user');
    if (userData) {
      const parsed = JSON.parse(userData);
      setUser(parsed);
      loadData(parsed.id);
    }
  }, []);

  const loadData = async (userId: string) => {
    const { data: profileData } = await supabase
      .from('student_profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    setProfile(profileData);

    const { data: collegesData } = await supabase
      .from('colleges')
      .select('*')
      .limit(30);

    setColleges(collegesData || []);

    const { data: existingList } = await supabase
      .from('student_college_lists')
      .select('id')
      .eq('student_id', userId)
      .maybeSingle();

    if (existingList) {
      loadExistingList(existingList.id);
    }
  };

  const loadExistingList = async (listId: string) => {
    const { data: items } = await supabase
      .from('list_items')
      .select('*, college:colleges(*)')
      .eq('list_id', listId);

    if (items && items.length > 0) {
      const formatted = items.map((item: any) => ({
        college: item.college,
        fitScore: item.fit_score,
        band: item.band,
        whyHere: item.why_here,
      }));
      setGeneratedList(formatted);
      setStep('results');
    }
  };

  const handleGenerate = async (mode: 'instant' | 'thinking') => {
    if (!profile) {
      toast.error('Please complete your profile first');
      return;
    }

    setLoading(true);
    setStep('generating');

    try {
      const result = await mockAI.generateCollegeList(profile, colleges, mode);
      setGeneratedList(result);

      const { data: list, error: listError } = await supabase
        .from('student_college_lists')
        .upsert({
          student_id: user.id,
          mix_config: distribution,
          balance: {
            Safety: result.filter(r => r.band === 'Safety').length,
            Match: result.filter(r => r.band === 'Match').length,
            Reach: result.filter(r => r.band === 'Reach').length,
            Lottery: result.filter(r => r.band === 'Lottery').length,
          },
        })
        .select()
        .single();

      if (list) {
        for (const item of result) {
          await supabase.from('list_items').upsert({
            list_id: list.id,
            college_id: item.college.id,
            band: item.band,
            fit_score: item.fitScore,
            why_here: item.whyHere,
            stage: 'Interested',
          });
        }
      }

      setStep('results');
      toast.success('College list generated!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate list');
      setStep('start');
    } finally {
      setLoading(false);
    }
  };

  const bandColors: Record<string, string> = {
    Safety: 'bg-green-500/10 text-green-500 border-green-500/20',
    Match: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    Reach: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    Lottery: 'bg-red-500/10 text-red-500 border-red-500/20',
  };

  if (step === 'start') {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Build Your College List</h1>
          <p className="text-muted-foreground">
            AI-powered recommendations based on your profile
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <Card className="hover:border-primary/50 transition-all cursor-pointer hover:scale-[1.02]">
            <CardHeader>
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <CardTitle>Instant Match</CardTitle>
              <CardDescription>
                Quick AI analysis generates your college list in seconds
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => handleGenerate('instant')}
                disabled={loading}
                className="w-full bg-primary hover:bg-primary/90"
              >
                Generate List
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:border-primary/50 transition-all cursor-pointer hover:scale-[1.02]">
            <CardHeader>
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                <Brain className="w-6 h-6 text-primary" />
              </div>
              <CardTitle>Thinking Mode</CardTitle>
              <CardDescription>
                Deep analysis with detailed reasoning for each recommendation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => handleGenerate('thinking')}
                disabled={loading}
                variant="outline"
                className="w-full"
              >
                Deep Analysis
              </Button>
            </CardContent>
          </Card>
        </div>

        {profile && (
          <Card>
            <CardHeader>
              <CardTitle>Your Profile</CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground mb-1">Academics</p>
                <p className="font-medium">GPA: {profile.academics?.gpa}</p>
                <p className="font-medium">SAT: {profile.academics?.sat}</p>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">Interests</p>
                <p className="font-medium">
                  {profile.interests?.fields?.join(', ')}
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  if (step === 'generating') {
    return (
      <div className="max-w-2xl mx-auto flex items-center justify-center min-h-[60vh]">
        <Card className="w-full">
          <CardContent className="pt-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto animate-pulse">
              <Brain className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold">Analyzing Your Profile</h2>
            <p className="text-muted-foreground">
              Our AI is finding the best college matches for you...
            </p>
            <div className="h-2 bg-secondary rounded-full overflow-hidden max-w-xs mx-auto">
              <div className="h-full bg-primary transition-all animate-pulse" style={{ width: '66%' }} />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const bandStats = {
    Safety: generatedList.filter(item => item.band === 'Safety').length,
    Match: generatedList.filter(item => item.band === 'Match').length,
    Reach: generatedList.filter(item => item.band === 'Reach').length,
    Lottery: generatedList.filter(item => item.band === 'Lottery').length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Your College List</h1>
        <p className="text-muted-foreground">
          {generatedList.length} colleges carefully selected for you
        </p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {Object.entries(bandStats).map(([band, count]) => (
          <Card key={band} className="text-center">
            <CardContent className="pt-6">
              <p className="text-3xl font-bold mb-1">{count}</p>
              <Badge className={bandColors[band]}>{band}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All ({generatedList.length})</TabsTrigger>
          <TabsTrigger value="Safety">Safety ({bandStats.Safety})</TabsTrigger>
          <TabsTrigger value="Match">Match ({bandStats.Match})</TabsTrigger>
          <TabsTrigger value="Reach">Reach ({bandStats.Reach})</TabsTrigger>
          <TabsTrigger value="Lottery">Lottery ({bandStats.Lottery})</TabsTrigger>
        </TabsList>

        {['all', 'Safety', 'Match', 'Reach', 'Lottery'].map((tab) => (
          <TabsContent key={tab} value={tab} className="space-y-3">
            {generatedList
              .filter((item) => tab === 'all' || item.band === tab)
              .map((item, idx) => (
                <Card key={idx} className="hover:border-primary/50 transition-all">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-bold">{item.college.name}</h3>
                          <Badge className={bandColors[item.band]}>
                            {item.band}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {item.college.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <TrendingUp className="w-4 h-4" />
                            {item.college.acceptance_rate}% acceptance
                          </span>
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4" />
                            {item.college.cost_band}
                          </span>
                        </div>
                        <p className="text-sm mb-2">
                          <span className="text-primary font-medium">Why here: </span>
                          {item.whyHere}
                        </p>
                        <div className="flex gap-2 flex-wrap">
                          {item.college.culture_tags.slice(0, 3).map((tag: string, i: number) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-1">
                          <span className="text-lg font-bold text-primary">
                            {item.fitScore}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">Fit Score</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
