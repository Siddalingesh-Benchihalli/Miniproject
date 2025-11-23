
'use client';

import { useAuth, Candidate, Election } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import { Loader2, CheckCircle, Vote as VoteIcon, BarChart2, User, MapPin, Mail, Phone, CalendarClock, Camera, Fingerprint, Hash } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { format } from 'date-fns';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Bar } from 'recharts';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '../ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import FaceCapture from '../auth/FaceCapture';

type VoteIntent = {
    electionId: string;
    candidateId: string;
}

export default function VoterDashboard() {
  const { elections, castVote, user, hasVotedForElection } = useAuth();
  const { toast } = useToast();
  const [votingFor, setVotingFor] = useState<{ electionId: string, candidateId: string } | null>(null);
  const [isVoteAuthDialogOpen, setIsVoteAuthDialogOpen] = useState(false);
  const [voteIntent, setVoteIntent] = useState<VoteIntent | null>(null);
  const [recentlyVotedIn, setRecentlyVotedIn] = useState<string | null>(null);

  const startVoteProcess = (electionId: string, candidateId: string) => {
    setVoteIntent({ electionId, candidateId });
    setIsVoteAuthDialogOpen(true);
  };

  const handleFaceVerificationForVote = (imageDataUrl: string) => {
    setIsVoteAuthDialogOpen(false);
    if (!voteIntent) return;

    const { electionId, candidateId } = voteIntent;
    
    setVotingFor({ electionId, candidateId });
    toast({ title: 'Verifying...', description: 'Please wait while we verify your identity.' });

    setTimeout(() => {
      // Simulate backend face check
      castVote(electionId, candidateId);
      setVotingFor(null);
      setVoteIntent(null);
      setRecentlyVotedIn(electionId); // Mark as recently voted
      toast({
        title: 'Vote Cast Successfully!',
        description: 'Your vote has been securely recorded.',
        className: 'bg-accent text-accent-foreground',
      });
      // After a delay, remove from recently voted to show the permanent "already voted" message
      setTimeout(() => setRecentlyVotedIn(null), 3000);
    }, 2000); // Simulate network latency & verification
  };


  const getCandidatesForVoterRegion = (election: Election) => {
      if (!user?.electionRegion) return [];
      const candidates = election.candidates[user.electionRegion] || [];
      // Sort candidates alphabetically by party name
      return candidates.sort((a, b) => a.party.localeCompare(b.party));
  }

  const getAllCandidatesForChart = (election: Election) => {
      return Object.values(election.candidates).flat();
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }
  
  const relevantElections = elections.filter(election => 
    user?.electionRegion && election.regions.includes(user.electionRegion)
  );

  return (
    <>
    <div className="container mx-auto py-8 px-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Voter Profile ID Card */}
        <div className="lg:col-span-1">
            <div className="sticky top-24">
                <Card className="w-full max-w-sm mx-auto shadow-lg rounded-xl overflow-hidden">
                    <CardHeader className="bg-primary/10 text-center p-4">
                         <Avatar className="h-24 w-24 mx-auto mb-3 border-4 border-primary shadow-md">
                            {user?.profilePhotoUrl && <AvatarImage src={user.profilePhotoUrl} alt={user.name} />}
                            <AvatarFallback className="text-3xl">{user?.name ? getInitials(user.name) : 'V'}</AvatarFallback>
                        </Avatar>
                        <CardTitle className="text-xl font-bold">{user?.name}</CardTitle>
                        <CardDescription className="text-sm">VOTER ID: {user?.voterId}</CardDescription>
                    </CardHeader>
                    <CardContent className="p-4 text-sm space-y-3">
                        <Separator />
                        <div className="flex items-start gap-3">
                            <Fingerprint className="h-5 w-5 text-muted-foreground mt-1 flex-shrink-0" />
                            <div>
                                <p className="text-muted-foreground text-xs">Aadhaar Number</p>
                                <p className="font-medium break-all">{user?.adharNo}</p>
                            </div>
                        </div>
                        <Separator />
                        <div className="flex items-start gap-3">
                            <MapPin className="h-5 w-5 text-muted-foreground mt-1 flex-shrink-0" />
                            <div>
                                <p className="text-muted-foreground text-xs">Election Region</p>
                                <p className="font-medium">{user?.electionRegion}</p>
                            </div>
                        </div>
                         <Separator />
                         <div className="flex items-start gap-3">
                            <User className="h-5 w-5 text-muted-foreground mt-1 flex-shrink-0" />
                            <div>
                                <p className="text-muted-foreground text-xs">Nationality</p>
                                <p className="font-medium">{user?.nationality}</p>
                            </div>
                        </div>
                        {user?.mobileNo && (
                            <>
                                <Separator />
                                <div className="flex items-start gap-3">
                                    <Phone className="h-5 w-5 text-muted-foreground mt-1 flex-shrink-0" />
                                    <div>
                                        <p className="text-muted-foreground text-xs">Mobile</p>
                                        <p className="font-medium">{user.mobileNo}</p>
                                    </div>
                                </div>
                            </>
                        )}
                        {user?.email && (
                            <>
                                <Separator />
                                <div className="flex items-start gap-3">
                                    <Mail className="h-5 w-5 text-muted-foreground mt-1 flex-shrink-0" />
                                    <div>
                                        <p className="text-muted-foreground text-xs">Email</p>
                                        <p className="font-medium break-all">{user.email}</p>
                                    </div>
                                </div>
                            </>
                        )}
                         <Separator />
                         <div className="flex items-start gap-3">
                            <Hash className="h-5 w-5 text-muted-foreground mt-1 flex-shrink-0" />
                            <div>
                                <p className="text-muted-foreground text-xs">Unique Address</p>
                                <p className="font-mono text-xs break-all">{user?.address}</p>
                            </div>
                        </div>

                    </CardContent>
                </Card>
            </div>
        </div>

        {/* Right Column: Elections */}
        <div className="lg:col-span-2">
            <div className="mb-8">
                <h1 className="text-4xl font-bold font-headline">Elections</h1>
                <p className="text-lg text-muted-foreground">Cast your vote or view results for the available elections below.</p>
            </div>
            <Accordion type="multiple" className="w-full space-y-4">
                {relevantElections.map((election) => {
                const voterCandidates = getCandidatesForVoterRegion(election);
                const allElectionCandidates = getAllCandidatesForChart(election);
                const chartData = allElectionCandidates.map(c => ({ name: c.name, votes: c.votes }));
                const hasVoted = hasVotedForElection(election.id);

                return (
                <AccordionItem value={election.id} key={election.id} className="border-b-0">
                    <AccordionTrigger className="bg-card p-4 rounded-lg shadow hover:shadow-md text-xl font-headline">
                        <div className="flex flex-col items-start text-left">
                            <span>{election.name}</span>
                            {election.resultsReleased ? (
                                <span className="text-sm font-normal text-blue-500 flex items-center gap-1 mt-1">
                                    <BarChart2 className="h-4 w-4"/> Results are public.
                                </span>
                            ) : hasVoted ? (
                                <span className="text-sm font-normal text-accent flex items-center gap-1 mt-1">
                                    <CheckCircle className="h-4 w-4"/> You have voted in this election.
                                </span>
                            ) : election.resultDate && (
                                <span className="text-sm font-normal text-primary flex items-center gap-1 mt-1">
                                    <CalendarClock className="h-4 w-4"/> Results will be announced on {format(election.resultDate, "PPP")}.
                                </span>
                            )}
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="pt-4">
                    {election.resultsReleased ? (
                        <Card>
                            <CardHeader>
                                <CardTitle>Official Results</CardTitle>
                                <CardDescription>The results for the {election.name} have been released.</CardDescription>
                            </CardHeader>
                            <CardContent className="h-96">
                                <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" angle={-15} textAnchor="end" height={50} interval={0} />
                                    <YAxis allowDecimals={false} />
                                    <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'hsl(var(--background))',
                                        borderColor: 'hsl(var(--border))'
                                    }}
                                    />
                                    <Legend />
                                    <Bar dataKey="votes" fill="hsl(var(--primary))" name="Votes" />
                                </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    ) : (
                        <>
                        {recentlyVotedIn === election.id ? (
                           <Alert className="mb-4 border-green-500 bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-300">
                                <CheckCircle className="h-4 w-4 !text-green-500" />
                                <AlertTitle>Vote Cast Successfully!</AlertTitle>
                                <AlertDescription>
                                    Your vote for the {election.name} has been securely recorded.
                                </AlertDescription>
                           </Alert>
                        ) : hasVoted ? (
                            <Alert className="mb-4 border-accent text-accent-foreground bg-accent/10">
                                <CheckCircle className="h-4 w-4 !text-accent" />
                                <AlertTitle>You have already voted!</AlertTitle>
                                <AlertDescription>
                                    Thank you for participating in the {election.name}. Your vote is securely recorded.
                                </AlertDescription>
                            </Alert>
                        ) : null}
                        <div className="grid gap-6 md:grid-cols-2">
                            {voterCandidates.map(candidate => (
                            <Card key={candidate.id} className="flex flex-col overflow-hidden shadow-lg hover:shadow-2xl transition-shadow duration-300">
                                <CardContent className="flex-grow p-6 space-y-4">
                                    <div className="flex items-center gap-4">
                                        <Avatar className="h-16 w-16">
                                            <AvatarImage src={candidate.partyLogoUrl} alt={candidate.party} data-ai-hint={candidate.partyLogoHint} />
                                            <AvatarFallback>{candidate.party.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <CardTitle className="text-xl font-headline">{candidate.name}</CardTitle>
                                            <CardDescription className="text-base mt-1 flex items-center gap-2">
                                                {candidate.party}
                                            </CardDescription>
                                        </div>
                                    </div>
                                </CardContent>
                                <CardFooter className="p-6 pt-0">
                                <Button
                                    className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                                    disabled={hasVoted || !!votingFor}
                                    onClick={() => startVoteProcess(election.id, candidate.id)}
                                >
                                    {votingFor?.candidateId === candidate.id ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                    <VoteIcon className="mr-2 h-4 w-4" />
                                    )}
                                    {votingFor?.candidateId === candidate.id ? 'Casting Vote...' : 'Cast Vote'}
                                </Button>
                                </CardFooter>
                            </Card>
                            ))}
                            {voterCandidates.length === 0 && <p className="text-muted-foreground col-span-full">No candidates have been added for your election region ({user?.electionRegion}) in this election yet.</p>}
                        </div>
                        </>
                    )}
                    </AccordionContent>
                </AccordionItem>
                )})}
                 {relevantElections.length === 0 && (
                    <Card>
                        <CardContent className="pt-6">
                            <p className="text-muted-foreground text-center">There are no active elections for your region ({user?.electionRegion}) at this time.</p>
                        </CardContent>
                    </Card>
                )}
            </Accordion>
        </div>
      </div>
    </div>
    <Dialog open={isVoteAuthDialogOpen} onOpenChange={setIsVoteAuthDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Verify Your Identity to Vote</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
                For security, please complete face verification to cast your vote for {' '}
                <span className="font-bold text-primary">
                    {
                        elections.find(e => e.id === voteIntent?.electionId)
                        ?.candidates[user?.electionRegion || '']
                        ?.find(c => c.id === voteIntent?.candidateId)?.name
                    }
                </span>.
            </p>
            <FaceCapture onCapture={handleFaceVerificationForVote} />
        </DialogContent>
    </Dialog>
    </>
  );
}
