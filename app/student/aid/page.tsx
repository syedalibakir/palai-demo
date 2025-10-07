'use client';

import { Card, CardContent } from '@/components/ui/card';
import { DollarSign } from 'lucide-react';

export default function AidPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Financial Aid</h1>
        <p className="text-muted-foreground">
          Scholarships, grants, and financial aid calculators
        </p>
      </div>
      <Card>
        <CardContent className="pt-12 pb-12 text-center">
          <DollarSign className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Coming soon</p>
        </CardContent>
      </Card>
    </div>
  );
}
