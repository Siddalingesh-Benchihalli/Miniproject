
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth, Election } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { PlusCircle, BarChart2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Bar } from 'recharts';

const electionSchema = z.object({
  name: z.string().min(5, 'Election name must be at least 5 characters.'),
});

export default function ElectionManager() {
  const { elections, addElection } = useAuth();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof electionSchema>>({
    resolver: zodResolver(electionSchema),
    defaultValues: { name: '' },
  });

  const onSubmit = (values: z.infer<typeof electionSchema>) => {
    addElection(values.name);
    toast({ title: 'Election Created', description: `The election "${values.name}" has been created.` });
    form.reset();
  };

  const getAllCandidatesForChart = (election: Election) => {
      return Object.values(election.candidates).flat();
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PlusCircle /> Create New Election
          </CardTitle>
          <CardDescription>Set up a new election for users to vote in.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Election Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Presidential Election 2024" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full md:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" /> Create Election
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart2 />
            Election Results
          </CardTitle>
          <CardDescription>Results from the polls across all elections.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {elections.map((election) => {
            const allCandidates = getAllCandidatesForChart(election);
            const chartData = allCandidates.map(c => ({ name: c.name, votes: c.votes }));
            return (
              <div key={election.id}>
                <h3 className="text-xl font-semibold mb-4">{election.name}</h3>
                {election.resultsReleased ? (
                  <>
                    {allCandidates.length > 0 ? (
                      <div className="h-96">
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
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No candidates in this election yet.</p>
                    )}
                  </>
                ) : (
                  <p className="text-muted-foreground">Results for this election are not yet released.</p>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
