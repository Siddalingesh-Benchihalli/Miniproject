'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Megaphone, Loader2, Calendar as CalendarIcon, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';

const authSchema = z.object({
    identifier: z.string().min(1, 'Admin ID, Email, or Phone is required'),
});

const dateSchema = z.object({
  date: z.date({
    required_error: "A result date is required.",
  }),
});


export default function ReleaseResults() {
  const { user, elections, releaseResults, announceResultDate } = useAuth();
  const { toast } = useToast();
  const [selectedElectionId, setSelectedElectionId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isReleasing, setIsReleasing] = useState(false);

  const authForm = useForm<z.infer<typeof authSchema>>({
    resolver: zodResolver(authSchema),
    defaultValues: { identifier: '' },
  });

  const dateForm = useForm<z.infer<typeof dateSchema>>({
    resolver: zodResolver(dateSchema),
  });
  
  const handleRelease = (values: z.infer<typeof authSchema>) => {
    if (values.identifier !== user?.voterId && values.identifier !== user?.email && values.identifier !== user?.mobileNo) {
        toast({
            title: 'Authentication Failed',
            description: 'The Admin ID, Email, or Phone you entered is incorrect.',
            variant: 'destructive',
        });
        return;
    }

    if (!selectedElectionId) return;

    setIsReleasing(true);
    setTimeout(() => {
        releaseResults(selectedElectionId);
        toast({
            title: 'Results Released!',
            description: `The results for the selected election are now public.`,
        });
        setIsReleasing(false);
        setIsDialogOpen(false);
        authForm.reset();
        setSelectedElectionId(null);
    }, 1500);
  };
  
  const handleAnnounceDate = (values: z.infer<typeof dateSchema>) => {
    if (!selectedElectionId) {
        toast({ title: 'Error', description: 'Please select an election first.', variant: 'destructive'});
        return;
    }
    announceResultDate(selectedElectionId, values.date);
    toast({
      title: 'Date Announced',
      description: `Result announcement date for "${selectedElection?.name}" has been set.`,
    });
  }

  const selectedElection = elections.find(e => e.id === selectedElectionId);

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone /> Announce & Release Results
          </CardTitle>
          <CardDescription>
            Select an election to announce the result date or to make the results public.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>1. Select Election</Label>
            <Select 
                value={selectedElectionId || ""} 
                onValueChange={(value) => {
                    setSelectedElectionId(value);
                    const election = elections.find(e => e.id === value);
                    if (election?.resultDate) {
                        dateForm.setValue('date', election.resultDate);
                    } else {
                        dateForm.reset();
                    }
                }}
                disabled={isDialogOpen}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select an election" />
              </SelectTrigger>
              <SelectContent>
                {elections.map((e) => (
                  <SelectItem key={e.id} value={e.id} disabled={e.resultsReleased}>
                    {e.name} {e.resultsReleased && "(Released)"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
      
      {selectedElectionId && !selectedElection?.resultsReleased && (
        <>
            <Card>
                <CardHeader>
                    <CardTitle>2. Announce Result Date (Optional)</CardTitle>
                    <CardDescription>Let voters know when to expect the results.</CardDescription>
                </CardHeader>
                <CardContent>
                     <Form {...dateForm}>
                        <form onSubmit={dateForm.handleSubmit(handleAnnounceDate)} className="flex items-end gap-4">
                        <FormField
                            control={dateForm.control}
                            name="date"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                <FormLabel>Result Date</FormLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                    <FormControl>
                                        <Button
                                        variant={"outline"}
                                        className={cn(
                                            "w-[240px] pl-3 text-left font-normal",
                                            !field.value && "text-muted-foreground"
                                        )}
                                        >
                                        {field.value ? (
                                            format(field.value, "PPP")
                                        ) : (
                                            <span>Pick a date</span>
                                        )}
                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                    </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={field.value}
                                        onSelect={field.onChange}
                                        initialFocus
                                    />
                                    </PopoverContent>
                                </Popover>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <Button type="submit">
                                <Check className="mr-2 h-4 w-4" />
                                Announce Date
                            </Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>3. Release Official Results</CardTitle>
                    <CardDescription>This action is irreversible and will make results public.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button className="w-full" disabled={!selectedElectionId || selectedElection?.resultsReleased} variant="destructive">
                            <Megaphone className="mr-2 h-4 w-4" />
                            Release Final Results Now
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                            <DialogTitle>Confirm Your Identity</DialogTitle>
                            <DialogDescription>
                                To release the results for "{selectedElection?.name}", please enter your Admin ID, Email, or Phone Number to confirm. This action cannot be undone.
                            </DialogDescription>
                            </DialogHeader>
                            <Form {...authForm}>
                                <form onSubmit={authForm.handleSubmit(handleRelease)} className="space-y-4">
                                    <FormField
                                    control={authForm.control}
                                    name="identifier"
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel>Admin ID, Email, or Phone</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Enter your identifier" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                    />
                                    <DialogFooter>
                                        <DialogClose asChild>
                                            <Button type="button" variant="secondary" disabled={isReleasing}>Cancel</Button>
                                        </DialogClose>
                                        <Button type="submit" disabled={isReleasing}>
                                            {isReleasing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                            {isReleasing ? 'Releasing...' : 'Confirm & Release'}
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </Form>
                        </DialogContent>
                    </Dialog>
                </CardContent>
            </Card>
        </>
      )}
    </div>
  );
}
