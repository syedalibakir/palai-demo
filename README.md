# PAL AI - College Counseling Platform

A full-stack AI-powered college counseling platform built with Next.js 14, TypeScript, Tailwind CSS, and Supabase.

## Features

### Student Portal
- **College Match Wizard**: AI-powered college recommendations with instant and thinking modes
- **Essay Platform**: Topic coach, drafting desk, and voice guard for authentic writing
- **Activities Tracker**: Showcase extracurriculars with AI-calculated impact scores
- **Supplements**: College-specific essay management
- **Financial Aid**: Scholarship discovery and aid calculators
- **Submissions**: Deadline tracking and application status

### Counselor Portal
- **Command Center**: Overview of all student progress
- **Student Management**: View detailed student profiles and work
- **Essay Review**: Provide feedback and track revisions
- **Reports**: Generate progress reports and analytics

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Database**: Supabase (PostgreSQL)
- **AI**: Mock AI services (no API costs)
- **Theme**: Dark mode with soft black + muted gold aesthetic

## Getting Started

### Prerequisites
- Node.js 18+
- Supabase account

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Set up environment variables in `.env`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Demo Accounts

### Student
- Email: aisha@pal.ai
- Password: demo123

### Counselor
- Email: rivera@pal.ai
- Password: demo123

## Database Schema

The application includes the following tables:
- `users` - User accounts with role-based access
- `student_profiles` - Extended student information
- `colleges` - College database (30 pre-seeded colleges)
- `student_college_lists` - College list configurations
- `list_items` - Individual colleges on lists
- `essays` - Student essays with version tracking
- `essay_comments` - Inline feedback and comments
- `activities` - Extracurricular activities
- `supplements` - College-specific essays
- `deadlines` - Application deadline tracking
- `scholarships` - Financial aid opportunities

## Mock AI Services

All AI features use local mock implementations:
- `generateCollegeList()` - Match colleges based on profile
- `reweightList()` - Adjust college distribution
- `essayPromptCoach()` - Generate topic suggestions
- `voiceGuard()` - Check writing authenticity
- `impactCalculator()` - Score activity significance
- `aidSimulator()` - Calculate financial aid scenarios

## Deployment

### Vercel
1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy

### Environment Variables
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

## Design System

### Colors
- Background: `#0A0D12` (Deep black)
- Surface: `#111923` (Dark gray)
- Primary: `#E8C766` (Muted gold)
- Text: `#E4ECF4` (Light gray)

### Typography
- Font: Inter
- Radius: 16-20px rounded corners
- Shadows: Soft gold glow effects

## Project Structure

```
app/
├── page.tsx                 # Role selector
├── student/                 # Student portal
│   ├── layout.tsx
│   ├── page.tsx            # Dashboard
│   ├── college-list/       # College matching
│   ├── essays/             # Essay platform
│   ├── activities/         # Activities tracker
│   ├── supplements/        # Supplements
│   ├── aid/                # Financial aid
│   └── submissions/        # Deadlines
├── counselor/              # Counselor portal
│   ├── layout.tsx
│   ├── page.tsx           # Command center
│   ├── students/          # Student management
│   └── reports/           # Reports & analytics
lib/
├── supabase.ts            # Supabase client
├── mock-ai.ts             # Mock AI services
└── utils.ts               # Utilities
components/
└── ui/                    # shadcn/ui components
```

## License

MIT
