type StudentProfile = {
  academics: {
    gpa: number;
    sat?: number;
    ap_courses?: string[];
  };
  interests: {
    fields: string[];
    career_goals: string[];
  };
  prefs: {
    location?: string[];
    size?: string[];
    culture?: string[];
  };
};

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

export const mockAI = {
  generateCollegeList: async (
    profile: StudentProfile,
    colleges: College[],
    mode: 'instant' | 'thinking' = 'instant'
  ) => {
    if (mode === 'thinking') {
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    const gpa = profile.academics.gpa;
    const sat = profile.academics.sat || 0;

    const scored = colleges.map(college => {
      let fitScore = 50;

      const interests = profile.interests.fields.map(f => f.toLowerCase());
      const collegeMajors = college.majors.map(m => m.toLowerCase());
      const hasInterestMatch = interests.some(i =>
        collegeMajors.some(m => m.includes(i) || i.includes(m))
      );
      if (hasInterestMatch) fitScore += 20;

      const prefCulture = profile.prefs.culture || [];
      const cultureMatch = prefCulture.some(p =>
        college.culture_tags.some(t => t.toLowerCase().includes(p.toLowerCase()))
      );
      if (cultureMatch) fitScore += 10;

      let band: 'Safety' | 'Match' | 'Reach' | 'Lottery' = 'Match';
      const acceptRate = college.acceptance_rate;

      if (gpa >= 3.8 && sat >= 1400) {
        if (acceptRate < 10) band = 'Reach';
        else if (acceptRate < 30) band = 'Match';
        else band = 'Safety';
      } else if (gpa >= 3.5 && sat >= 1300) {
        if (acceptRate < 15) band = 'Lottery';
        else if (acceptRate < 40) band = 'Reach';
        else if (acceptRate < 60) band = 'Match';
        else band = 'Safety';
      } else {
        if (acceptRate < 20) band = 'Lottery';
        else if (acceptRate < 50) band = 'Reach';
        else if (acceptRate < 70) band = 'Match';
        else band = 'Safety';
      }

      const whyReasons = [];
      if (hasInterestMatch) {
        const matchedField = interests.find(i =>
          collegeMajors.some(m => m.includes(i) || i.includes(m))
        );
        whyReasons.push(`Strong ${matchedField} program`);
      }
      if (cultureMatch) {
        whyReasons.push(`${prefCulture[0]} environment`);
      }
      if (college.selectivity.includes('Selective')) {
        whyReasons.push('Academically rigorous');
      }

      return {
        college,
        fitScore: Math.min(100, fitScore),
        band,
        whyHere: whyReasons.length > 0 ? whyReasons.join(', ') : 'Good academic fit',
      };
    });

    scored.sort((a, b) => b.fitScore - a.fitScore);

    const distribution = {
      Safety: 6,
      Match: 10,
      Reach: 6,
      Lottery: 2,
    };

    const result: typeof scored = [];
    for (const [targetBand, count] of Object.entries(distribution)) {
      const candidates = scored.filter(s => s.band === targetBand && !result.includes(s));
      result.push(...candidates.slice(0, count));
    }

    return result.slice(0, 24);
  },

  reweightList: async (
    list: Array<{ college: College; fitScore: number; band: string }>,
    sliders: { safety: number; match: number; reach: number; lottery: number }
  ) => {
    const total = sliders.safety + sliders.match + sliders.reach + sliders.lottery;
    const normalized = {
      Safety: Math.round((sliders.safety / total) * 24),
      Match: Math.round((sliders.match / total) * 24),
      Reach: Math.round((sliders.reach / total) * 24),
      Lottery: Math.round((sliders.lottery / total) * 24),
    };

    return {
      distribution: normalized,
      rebalanced: list.slice(0, 24),
    };
  },

  essayPromptCoach: async (profile: StudentProfile) => {
    const interests = profile.interests.fields;
    const goals = profile.interests.career_goals;

    return [
      {
        topic: 'Overcoming a Challenge',
        rationale: 'Shows resilience and growth mindset',
        prompt: 'Describe a time you faced a significant obstacle and how you overcame it.',
      },
      {
        topic: 'Academic Passion',
        rationale: `Strong connection to your interest in ${interests[0]}`,
        prompt: `What sparked your interest in ${interests[0]}, and how have you pursued it?`,
      },
      {
        topic: 'Community Impact',
        rationale: 'Demonstrates leadership and empathy',
        prompt: 'Describe how you\'ve contributed to your community and what you learned.',
      },
      {
        topic: 'Identity and Background',
        rationale: 'Authentic voice and personal perspective',
        prompt: 'What aspects of your background shape who you are today?',
      },
      {
        topic: 'Intellectual Curiosity',
        rationale: 'Shows love of learning',
        prompt: 'Describe an idea or topic that intellectually excites you.',
      },
      {
        topic: 'Future Goals',
        rationale: `Aligns with your ${goals[0]} aspirations`,
        prompt: 'Where do you see yourself in 10 years, and what steps will get you there?',
      },
      {
        topic: 'Creative Expression',
        rationale: 'Shows unique perspective',
        prompt: 'How do you express yourself creatively?',
      },
      {
        topic: 'Failure and Growth',
        rationale: 'Demonstrates self-awareness',
        prompt: 'Describe a time you failed and what it taught you.',
      },
    ];
  },

  voiceGuard: async (text: string) => {
    const formalPhrases = [
      { phrase: 'utilize', suggestion: 'use', position: text.indexOf('utilize') },
      { phrase: 'in conclusion', suggestion: 'Remove (show don\'t tell)', position: text.indexOf('in conclusion') },
      { phrase: 'plethora', suggestion: 'many', position: text.indexOf('plethora') },
    ].filter(p => p.position !== -1);

    const flags = formalPhrases.slice(0, 3).map(p => ({
      original: p.phrase,
      suggestion: p.suggestion,
      reason: 'Too formal for authentic voice',
      position: p.position,
    }));

    return {
      flags,
      score: Math.max(0, 100 - (flags.length * 15)),
    };
  },

  impactCalculator: async (activity: {
    title: string;
    role: string;
    hours_per_week: number;
    impact: any;
  }) => {
    let score = 30;

    if (activity.hours_per_week >= 10) score += 20;
    else if (activity.hours_per_week >= 5) score += 10;

    const leadershipWords = ['president', 'founder', 'captain', 'lead', 'director'];
    if (leadershipWords.some(w => activity.role?.toLowerCase().includes(w))) {
      score += 25;
    }

    if (activity.impact?.awards?.length > 0) score += 15;
    if (activity.impact?.people_impacted > 50) score += 10;

    return Math.min(100, score);
  },

  aidSimulator: async (inputs: {
    income: number;
    assets: number;
    familySize: number;
  }) => {
    const { income, assets, familySize } = inputs;

    let efc = Math.max(0, income * 0.22 + assets * 0.05 - (familySize * 3000));

    const scenarios = [
      { type: 'Most Selective (generous aid)', netPrice: Math.max(0, Math.min(income * 0.1, 15000)) },
      { type: 'Public In-State', netPrice: Math.max(10000, income * 0.15) },
      { type: 'Public Out-of-State', netPrice: Math.max(25000, income * 0.25) },
      { type: 'Private (moderate aid)', netPrice: Math.max(20000, income * 0.20) },
    ];

    return {
      efc: Math.round(efc),
      sai: Math.round(efc * 0.9),
      scenarios,
    };
  },
};
