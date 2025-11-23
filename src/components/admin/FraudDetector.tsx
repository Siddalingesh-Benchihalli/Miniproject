
'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { detectVoteFraud } from '@/ai/flows/detect-vote-fraud';
import { Loader2, ShieldAlert, ShieldCheck, Microscope } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type FraudResult = {
  isFraudulent: boolean;
  fraudExplanation: string;
};

export default function FraudDetector() {
  const { votes, elections } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<FraudResult | null>(null);
  const [selectedElectionId, setSelectedElectionId] = useState<string | null>(null);

  const handleAnalysis = async () => {
    if (!selectedElectionId) return;

    setIsLoading(true);
    setResult(null);

    const election = elections.find(e => e.id === selectedElectionId);
    if (!election) {
        setIsLoading(false);
        return;
    }

    const allCandidates = Object.values(election.candidates).flat();
    const electionVotes = votes.filter(v => v.electionId === selectedElectionId);
    const voteAddresses = electionVotes.map(v => v.voterAddress);
    const electionDetails = `Election: ${election.name} with candidates: ${allCandidates.map(c => c.name).join(', ')}.`;

    try {
        const analysisResult = await detectVoteFraud({ voteAddresses, electionDetails });
        setResult(analysisResult);
    } catch (error) {
        console.error("Fraud detection failed:", error);
        setResult({
            isFraudulent: true,
            fraudExplanation: 'An error occurred during analysis. Please check the server logs.'
        });
    }

    setIsLoading(false);
  };

  const electionVotesCount = selectedElectionId ? votes.filter(v => v.electionId === selectedElectionId).length : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Microscope />
            Fraud Detection
        </CardTitle>
        <CardDescription>Analyze voting patterns for potential fraudulent activity using AI.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Select onValueChange={setSelectedElectionId}>
            <SelectTrigger>
                <SelectValue placeholder="Select an election to analyze" />
            </SelectTrigger>
            <SelectContent>
                {elections.map(e => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}
            </SelectContent>
        </Select>

        <p className="text-sm text-muted-foreground">
          There are currently <span className="font-bold text-primary">{electionVotesCount}</span> votes recorded for the selected election.
        </p>
        <Button onClick={handleAnalysis} disabled={isLoading || !selectedElectionId || electionVotesCount === 0} className="w-full">
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Microscope className="mr-2 h-4 w-4" />
          )}
          {isLoading ? 'Analyzing...' : 'Run Fraud Analysis'}
        </Button>
        {result && (
          <Alert variant={result.isFraudulent ? 'destructive' : 'default'} className={!result.isFraudulent ? 'border-green-500' : ''}>
            {result.isFraudulent ? <ShieldAlert className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4 text-green-500" />}
            <AlertTitle>{result.isFraudulent ? 'Fraud Detected' : 'No Fraud Detected'}</AlertTitle>
            <AlertDescription>{result.fraudExplanation}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
