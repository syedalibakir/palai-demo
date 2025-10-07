'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/lib/supabase';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  School,
  FileText,
  Trophy,
  User,
  Mail,
} from 'lucide-react';

type Student = {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
};

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentData, setStudentData] = useState<any>({
    colleges: [],
    essays: [],
    activities: [],
  });

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    if (selectedStudent) {
      loadStudentData(selectedStudent.id);
    }
  }, [selectedStudent]);

  const loadStudents = async () => {
    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'student')
      .order('name');

    if (data && data.length > 0) {
      setStudents(data);
      setSelectedStudent(data[0]);
    }
  };

  const loadStudentData = async (studentId: string) => {
    const { data: lists } = await supabase
      .from('student_college_lists')
      .select('id')
      .eq('student_id', studentId)
      .maybeSingle();

    let colleges: any[] = [];
    if (lists) {
      const { data: items } = await supabase
        .from('list_items')
        .select('*, college:colleges(*)')
        .eq('list_id', lists.id);
      colleges = items || [];
    }

    const { data: essays } = await supabase
      .from('essays')
      .select('*')
      .eq('student_id', studentId)
      .order('updated_at', { ascending: false });

    const { data: activities } = await supabase
      .from('activities')
      .select('*')
      .eq('student_id', studentId)
      .order('significance_score', { ascending: false });

    setStudentData({
      colleges: colleges,
      essays: essays || [],
      activities: activities || [],
    });
  };

  const statusColors: Record<string, string> = {
    Draft: 'bg-yellow-500/10 text-yellow-500',
    Review: 'bg-blue-500/10 text-blue-500',
    Revised: 'bg-green-500/10 text-green-500',
    Final: 'bg-primary/10 text-primary',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Students</h1>
        <p className="text-muted-foreground">
          View and manage student progress across all areas
        </p>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        <div className="space-y-3">
          <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
            Your Students ({students.length})
          </h2>
          {students.map((student) => (
            <Card
              key={student.id}
              className={`cursor-pointer hover:border-primary/50 transition-all ${
                selectedStudent?.id === student.id ? 'border-primary' : ''
              }`}
              onClick={() => setSelectedStudent(student)}
            >
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {student.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{student.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {student.email}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {selectedStudent ? (
          <div className="md:col-span-3 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <Avatar className="w-16 h-16">
                    <AvatarFallback className="bg-primary/10 text-primary text-xl">
                      {selectedStudent.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <CardTitle className="text-2xl">{selectedStudent.name}</CardTitle>
                    <p className="text-muted-foreground flex items-center gap-2 mt-1">
                      <Mail className="w-4 h-4" />
                      {selectedStudent.email}
                    </p>
                  </div>
                  <Badge className="bg-green-500/10 text-green-500">Active</Badge>
                </div>
              </CardHeader>
            </Card>

            <Tabs defaultValue="colleges">
              <TabsList>
                <TabsTrigger value="colleges">
                  College List ({studentData.colleges.length})
                </TabsTrigger>
                <TabsTrigger value="essays">
                  Essays ({studentData.essays.length})
                </TabsTrigger>
                <TabsTrigger value="activities">
                  Activities ({studentData.activities.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="colleges" className="space-y-3">
                {studentData.colleges.length === 0 ? (
                  <Card>
                    <CardContent className="pt-12 pb-12 text-center">
                      <School className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">
                        Student hasn't created a college list yet
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  studentData.colleges.map((item: any) => (
                    <Card key={item.id}>
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-bold">{item.college.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              {item.college.location}
                            </p>
                          </div>
                          <Badge variant="outline">{item.band}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="essays" className="space-y-3">
                {studentData.essays.length === 0 ? (
                  <Card>
                    <CardContent className="pt-12 pb-12 text-center">
                      <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">
                        No essays created yet
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  studentData.essays.map((essay: any) => (
                    <Card key={essay.id} className="hover:border-primary/50 transition-all">
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-bold">{essay.title}</h3>
                              <Badge className={statusColors[essay.status]}>
                                {essay.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {essay.prompt}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {essay.word_count} words • Last updated:{' '}
                              {new Date(essay.updated_at).toLocaleDateString()}
                            </p>
                          </div>
                          {essay.status === 'Review' && (
                            <Button size="sm">Review</Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              <TabsContent value="activities" className="space-y-3">
                {studentData.activities.length === 0 ? (
                  <Card>
                    <CardContent className="pt-12 pb-12 text-center">
                      <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">
                        No activities added yet
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  studentData.activities.map((activity: any) => (
                    <Card key={activity.id}>
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-bold">{activity.title}</h3>
                              <Badge variant="outline">{activity.role}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {activity.hours_per_week} hrs/week
                            </p>
                          </div>
                          <div className="text-center">
                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-sm font-bold text-primary">
                                {Math.round(activity.significance_score)}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">Impact</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </div>
        ) : (
          <div className="md:col-span-3">
            <Card>
              <CardContent className="pt-12 pb-12 text-center">
                <User className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  Select a student to view their details
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
