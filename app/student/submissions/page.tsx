'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Send } from 'lucide-react';

export default function SubmissionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Submissions</h1>
        <p className="text-muted-foreground">
          Track application deadlines and submission status
        </p>
      </div>
      <Card>
        <CardContent className="pt-12 pb-12 text-center">
          <Send className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Coming soon</p>
        </CardContent>
      </Card>
    </div>
  );
}
