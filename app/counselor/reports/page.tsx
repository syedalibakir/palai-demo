'use client';

import { Card, CardContent } from '@/components/ui/card';
import { ChartBar as FileBarChart } from 'lucide-react';

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Reports</h1>
        <p className="text-muted-foreground">
          Generate and export progress reports
        </p>
      </div>
      <Card>
        <CardContent className="pt-12 pb-12 text-center">
          <FileBarChart className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Coming soon</p>
        </CardContent>
      </Card>
    </div>
  );
}
