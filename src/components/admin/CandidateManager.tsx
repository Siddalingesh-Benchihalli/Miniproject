
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { PlusCircle, Trash2, UserPlus, Users } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';
import Image from 'next/image';

const candidateSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  party: z.string().min(3, 'Party must be at least 3 characters.'),
  photo: z.any().refine(file => file, 'Photo is required.'),
  partyLogo: z.any().refine(file => file, 'Party logo is required.'),
  adharNo: z.string().length(12, 'Aadhaar Number must be 12 digits.'),
  voterId: z.string().min(6, 'Voter ID must be at least 6 characters.'),
  panNo: z.string().length(10, 'PAN Number must be 10 characters.'),
  district: z.string().min(2, 'District is required.'),
  taluk: z.string().min(2, 'Taluk is required.'),
  nativePlace: z.string().min(2, 'Native Place is required.'),
  nationality: z.string().min(2, 'Nationality is required.'),
  region: z.string({ required_error: 'Please select an election region.'}),
});

export default function CandidateManager() {
  const { elections, addCandidate, removeCandidate } = useAuth();
  const { toast } = useToast();
  const [selectedElectionId, setSelectedElectionId] = useState<string | null>(elections.length > 0 ? elections[0].id : null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [partyLogoPreview, setPartyLogoPreview] = useState<string | null>(null);


  const form = useForm<z.infer<typeof candidateSchema>>({
    resolver: zodResolver(candidateSchema),
    defaultValues: { name: '', party: '', photo: null, partyLogo: null, adharNo: '', voterId: '', panNo: '', district: '', taluk: '', nativePlace: '', nationality: '' },
  });

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      form.setValue('photo', file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePartyLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      form.setValue('partyLogo', file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPartyLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (values: z.infer<typeof candidateSchema>) => {
    if (!selectedElectionId) {
        toast({ title: 'Error', description: 'Please select an election first.', variant: 'destructive'});
        return;
    }
    if (values.photo && photoPreview && values.partyLogo && partyLogoPreview) {
        const { photo, partyLogo, region, ...candidateData } = values;
        addCandidate(selectedElectionId, region, candidateData, photoPreview, partyLogoPreview);
        toast({ title: 'Candidate Added', description: `${values.name} has been added to the ballot for the ${region} region.` });
        form.reset();
        setPhotoPreview(null);
        setPartyLogoPreview(null);
    }
  };

  const handleRemove = (electionId: string, region: string, candidateId: string, name: string) => {
    removeCandidate(electionId, region, candidateId);
    toast({ title: 'Candidate Removed', description: `${name} has been removed from the ballot.`, variant: 'destructive'});
  }

  const currentElection = elections.find(e => e.id === selectedElectionId);

  return (
    <div className="space-y-8">
       <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Users /> Manage Candidates
                </CardTitle>
                <CardDescription>Select an election to view and manage its candidates by region.</CardDescription>
            </CardHeader>
            <CardContent>
                <Select value={selectedElectionId || ''} onValueChange={(value) => setSelectedElectionId(value)}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select an election" />
                    </SelectTrigger>
                    <SelectContent>
                        {elections.map(election => (
                            <SelectItem key={election.id} value={election.id}>{election.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </CardContent>
        </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus /> Add New Candidate
          </CardTitle>
          <CardDescription>Enter the details for a new candidate to add them to a region within the selected election.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="region"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Election Region</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value} disabled={!currentElection}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a region for the candidate" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {currentElection?.regions.map(region => (
                                        <SelectItem key={region} value={region}>{region}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                 />
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Candidate Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Jane Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="party"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Political Party</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Independent" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="voterId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Voter ID</FormLabel>
                      <FormControl>
                        <Input placeholder="Candidate's Voter ID" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="adharNo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Aadhaar Number</FormLabel>
                      <FormControl>
                        <Input placeholder="12-digit Aadhaar Number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="panNo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>PAN Number</FormLabel>
                      <FormControl>
                        <Input placeholder="10-character PAN" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="district"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>District</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., North" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="taluk"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Taluk</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Central" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="nativePlace"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Native Place</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Capital City" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="nationality"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nationality</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Indian" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="photo"
                  render={() => (
                    <FormItem>
                      <FormLabel>Candidate Photo</FormLabel>
                      <FormControl>
                        <Input type="file" accept="image/*" onChange={handlePhotoChange} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="partyLogo"
                  render={() => (
                    <FormItem>
                      <FormLabel>Party Logo</FormLabel>
                      <FormControl>
                        <Input type="file" accept="image/*" onChange={handlePartyLogoChange} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-around items-start mt-4">
                {photoPreview && (
                  <div className="flex flex-col items-center">
                    <p className="text-sm font-medium mb-2">Photo Preview</p>
                    <Image src={photoPreview} alt="Candidate photo preview" width={100} height={100} className="rounded-full object-cover" />
                  </div>
                )}
                {partyLogoPreview && (
                  <div className="flex flex-col items-center">
                    <p className="text-sm font-medium mb-2">Party Logo Preview</p>
                    <Image src={partyLogoPreview} alt="Party logo preview" width={100} height={100} className="object-contain" />
                  </div>
                )}
              </div>
              <Button type="submit" className="w-full md:w-auto" disabled={!selectedElectionId}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Candidate
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users /> Current Candidates for {currentElection?.name || '...'}
          </CardTitle>
          <CardDescription>The list of candidates currently on the ballot for the selected election, grouped by region.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentElection && Object.keys(currentElection.candidates).length > 0 ? (
            Object.entries(currentElection.candidates).map(([region, candidates]) => (
              <div key={region}>
                <h3 className="text-lg font-semibold mb-2 text-primary">{region}</h3>
                {candidates.length > 0 ? (
                    <div className="overflow-x-auto border rounded-lg">
                        <Table>
                        <TableHeader>
                            <TableRow>
                            <TableHead>Candidate</TableHead>
                            <TableHead>Party</TableHead>
                            <TableHead>Voter ID</TableHead>
                            <TableHead>Nationality</TableHead>
                            <TableHead>Votes</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {candidates.map(candidate => (
                            <TableRow key={candidate.id}>
                                <TableCell className="font-medium">
                                <div className="flex items-center gap-3">
                                    <Avatar>
                                        <AvatarFallback>{candidate.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    {candidate.name}
                                </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        {candidate.partyLogoUrl && <Image src={candidate.partyLogoUrl} alt={candidate.party} width={24} height={24} className="object-contain" />}
                                        {candidate.party}
                                    </div>
                                </TableCell>
                                <TableCell>{candidate.voterId}</TableCell>
                                <TableCell>{candidate.nationality}</TableCell>
                                <TableCell>{currentElection.resultsReleased ? candidate.votes : 'Hidden'}</TableCell>
                                <TableCell className="text-right">
                                <Button variant="ghost" size="icon" onClick={() => handleRemove(currentElection.id, region, candidate.id, candidate.name)}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                    <span className="sr-only">Remove Candidate</span>
                                </Button>
                                </TableCell>
                            </TableRow>
                            ))}
                        </TableBody>
                        </Table>
                    </div>
                ) : (
                    <p className="text-sm text-muted-foreground ml-2">No candidates found for this region.</p>
                )}
              </div>
            ))
          ) : (
            <p className="text-center text-muted-foreground">No candidates or regions found for this election.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
