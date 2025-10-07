'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/lib/supabase';
import { mockAI } from '@/lib/mock-ai';
import { toast } from 'sonner';
import { FileText, Plus, Sparkles, TriangleAlert as AlertTriangle, CircleCheck as CheckCircle2, CreditCard as Edit, Lightbulb } from 'lucide-react';

type Essay = {
  id: string;
  title: string;
  prompt: string;
  body: string;
  status: string;
  word_count: number;
  created_at: string;
};

export default function EssaysPage() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [essays, setEssays] = useState<Essay[]>([]);
  const [topics, setTopics] = useState<any[]>([]);
  const [selectedEssay, setSelectedEssay] = useState<Essay | null>(null);
  const [voiceCheck, setVoiceCheck] = useState<any>(null);
  const [showTopics, setShowTopics] = useState(false);
  const [loading, setLoading] = useState(false);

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

    const { data: essaysData } = await supabase
      .from('essays')
      .select('*')
      .eq('student_id', userId)
      .order('created_at', { ascending: false });

    setEssays(essaysData || []);
  };

  const handleGetTopics = async () => {
    if (!profile) {
      toast.error('Please complete your profile first');
      return;
    }

    setLoading(true);
    try {
      const result = await mockAI.essayPromptCoach(profile);
      setTopics(result);
      setShowTopics(true);
      toast.success('Topic ideas generated!');
    } catch (error) {
      toast.error('Failed to generate topics');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEssay = async (topic: any) => {
    try {
      const { data, error } = await supabase
        .from('essays')
        .insert({
          student_id: user.id,
          title: topic.topic,
          prompt: topic.prompt,
          body: '',
          status: 'Draft',
          word_count: 0,
        })
        .select()
        .single();

      if (data) {
        setEssays([data, ...essays]);
        setShowTopics(false);
        setSelectedEssay(data);
        toast.success('Essay created!');
      }
    } catch (error) {
      toast.error('Failed to create essay');
    }
  };

  const handleSaveEssay = async () => {
    if (!selectedEssay) return;

    try {
      const wordCount = selectedEssay.body.trim().split(/\s+/).length;
      await supabase
        .from('essays')
        .update({
          body: selectedEssay.body,
          word_count: wordCount,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedEssay.id);

      const voiceResult = await mockAI.voiceGuard(selectedEssay.body);
      setVoiceCheck(voiceResult);

      setEssays(essays.map(e => e.id === selectedEssay.id ? { ...e, body: selectedEssay.body, word_count: wordCount } : e));
      toast.success('Essay saved!');
    } catch (error) {
      toast.error('Failed to save essay');
    }
  };

  const statusColors: Record<string, string> = {
    Draft: 'bg-yellow-500/10 text-yellow-500',
    Review: 'bg-blue-500/10 text-blue-500',
    Revised: 'bg-green-500/10 text-green-500',
    Final: 'bg-primary/10 text-primary',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Essays</h1>
          <p className="text-muted-foreground">
            Craft compelling personal statements with AI guidance
          </p>
        </div>
        <Dialog open={showTopics} onOpenChange={setShowTopics}>
          <DialogTrigger asChild>
            <Button onClick={handleGetTopics} disabled={loading} className="gap-2">
              <Sparkles className="w-4 h-4" />
              Get Topic Ideas
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-auto">
            <DialogHeader>
              <DialogTitle>Essay Topic Suggestions</DialogTitle>
              <DialogDescription>
                AI-generated topics based on your profile and interests
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              {topics.map((topic, idx) => (
                <Card key={idx} className="hover:border-primary/50 transition-all">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{topic.topic}</CardTitle>
                        <CardDescription className="text-sm mb-3">
                          {topic.prompt}
                        </CardDescription>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Lightbulb className="w-3 h-3 text-primary" />
                          {topic.rationale}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Button
                      onClick={() => handleCreateEssay(topic)}
                      variant="outline"
                      className="w-full"
                    >
                      Start This Essay
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {essays.length === 0 ? (
        <Card>
          <CardContent className="pt-12 pb-12 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-bold mb-2">No essays yet</h3>
            <p className="text-muted-foreground mb-6">
              Get AI-powered topic suggestions to get started
            </p>
            <Button onClick={handleGetTopics} disabled={loading}>
              <Sparkles className="w-4 h-4 mr-2" />
              Get Topic Ideas
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="space-y-3">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
              Your Essays ({essays.length})
            </h2>
            {essays.map((essay) => (
              <Card
                key={essay.id}
                className={`cursor-pointer hover:border-primary/50 transition-all ${
                  selectedEssay?.id === essay.id ? 'border-primary' : ''
                }`}
                onClick={() => setSelectedEssay(essay)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <CardTitle className="text-base line-clamp-1">
                      {essay.title}
                    </CardTitle>
                    <Badge className={statusColors[essay.status]} variant="outline">
                      {essay.status}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs">
                    {essay.word_count} words
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>

          {selectedEssay ? (
            <div className="md:col-span-2 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>{selectedEssay.title}</CardTitle>
                  <CardDescription>{selectedEssay.prompt}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Textarea
                    value={selectedEssay.body}
                    onChange={(e) =>
                      setSelectedEssay({ ...selectedEssay, body: e.target.value })
                    }
                    placeholder="Start writing your essay here..."
                    className="min-h-[400px] font-serif text-base leading-relaxed"
                  />
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      {selectedEssay.body.trim().split(/\s+/).filter(w => w).length} words
                    </p>
                    <Button onClick={handleSaveEssay} className="gap-2">
                      Save Essay
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {voiceCheck && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-primary" />
                      Voice Guard Analysis
                    </CardTitle>
                    <CardDescription>
                      Authenticity Score: {voiceCheck.score}/100
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {voiceCheck.flags.length === 0 ? (
                      <div className="flex items-center gap-2 text-green-500">
                        <CheckCircle2 className="w-5 h-5" />
                        <p className="text-sm">Your voice sounds authentic!</p>
                      </div>
                    ) : (
                      voiceCheck.flags.map((flag: any, idx: number) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20"
                        >
                          <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-sm font-medium">
                              "{flag.original}" → {flag.suggestion}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {flag.reason}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <div className="md:col-span-2">
              <Card>
                <CardContent className="pt-12 pb-12 text-center">
                  <Edit className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">
                    Select an essay to start editing
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
