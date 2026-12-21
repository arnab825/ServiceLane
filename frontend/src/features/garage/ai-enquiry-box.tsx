'use client';

import * as React from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { garageFetch } from '@/lib/garage-api';

interface AiEnquiryBoxProps {
  title: string;
  description: string;
  placeholder: string;
}

export function AiEnquiryBox({ title, description, placeholder }: AiEnquiryBoxProps) {
  const [question, setQuestion] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [answer, setAnswer] = React.useState<string | null>(null);

  async function handleAsk() {
    const trimmed = question.trim();
    if (trimmed.length < 2) {
      setAnswer('Please enter a short question first.');
      return;
    }
    setLoading(true);
    setAnswer(null);
    try {
      const res = await garageFetch<{
        data?: { answer?: string; reply?: string; message?: string };
        answer?: string;
        reply?: string;
        message?: string;
      }>('/ai/enquiry', {
        method: 'POST',
        body: JSON.stringify({ message: trimmed }),
      });
      const payload = res?.data ?? res;
      setAnswer(
        payload?.answer ?? payload?.reply ?? payload?.message ?? 'AI response received.',
      );
    } catch (err) {
      setAnswer(err instanceof Error ? err.message : 'Unable to reach AI assistant.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-accent" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={placeholder}
            className="h-10 flex-1 rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
          <Button type="button" size="sm" onClick={handleAsk} disabled={loading}>
            <Sparkles className="h-4 w-4" />
            {loading ? 'Thinking...' : 'Ask AI'}
          </Button>
        </div>
        {answer && (
          <p className="rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs text-foreground-secondary">
            {answer}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
