'use client';

import { Card, CardContent } from '@/components/ui/card';
import { File as FileEdit } from 'lucide-react';

export default function SupplementsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Supplements</h1>
        <p className="text-muted-foreground">
          College-specific supplemental essays and prompts
        </p>
      </div>
      <Card>
        <CardContent className="pt-12 pb-12 text-center">
          <FileEdit className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Coming soon</p>
        </CardContent>
      </Card>
    </div>
  );
}
