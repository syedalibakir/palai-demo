import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          role: 'student' | 'counselor';
          name: string;
          email: string;
          avatar_url: string | null;
          created_at: string;
        };
      };
      colleges: {
        Row: {
          id: string;
          name: string;
          location: string;
          selectivity: string;
          cost_band: string;
          majors: string[];
          culture_tags: string[];
          acceptance_rate: number;
        };
      };
      student_college_lists: {
        Row: {
          id: string;
          student_id: string;
          mix_config: any;
          balance: any;
          locked: boolean;
          created_at: string;
        };
      };
      list_items: {
        Row: {
          id: string;
          list_id: string;
          college_id: string;
          band: 'Safety' | 'Match' | 'Reach' | 'Lottery';
          fit_score: number;
          why_here: string;
          stage: 'Interested' | 'Applying' | 'Applied' | 'Decision';
          notes: string;
          created_at: string;
        };
      };
      essays: {
        Row: {
          id: string;
          student_id: string;
          title: string;
          prompt: string;
          body: string;
          status: 'Draft' | 'Review' | 'Revised' | 'Final';
          admit_band: string;
          word_count: number;
          created_at: string;
          updated_at: string;
        };
      };
      activities: {
        Row: {
          id: string;
          student_id: string;
          title: string;
          role: string;
          start_date: string;
          end_date: string | null;
          hours_per_week: number;
          impact: any;
          significance_score: number;
          created_at: string;
        };
      };
      supplements: {
        Row: {
          id: string;
          student_id: string;
          college_id: string;
          prompt: string;
          word_limit: number;
          status: 'Not Started' | 'Draft' | 'Complete';
          due_date: string;
          body: string;
          created_at: string;
        };
      };
      deadlines: {
        Row: {
          id: string;
          student_id: string;
          label: string;
          due_at: string;
          kind: 'Essay' | 'Supplement' | 'Scholarship' | 'Application';
          status: 'Upcoming' | 'Complete' | 'Overdue';
          created_at: string;
        };
      };
    };
  };
};
