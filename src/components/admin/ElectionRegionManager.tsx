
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
import { PlusCircle, Trash2, Map } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';

const regionSchema = z.object({
  name: z.string().min(3, 'Region name must be at least 3 characters.'),
});

export default function ElectionRegionManager() {
  const { elections, addElectionRegion, removeElectionRegion } = useAuth();
  const { toast } = useToast();
  const [selectedElectionId, setSelectedElectionId] = useState<string | null>(null);

  const form = useForm<z.infer<typeof regionSchema>>({
    resolver: zodResolver(regionSchema),
    defaultValues: { name: '' },
  });

  const onSubmit = (values: z.infer<typeof regionSchema>) => {
    if (!selectedElectionId) {
        toast({ title: 'Error', description: 'Please select an election first.', variant: 'destructive'});
        return;
    }
    const success = addElectionRegion(selectedElectionId, values.name);
    if (success) {
      toast({ title: 'Region Added', description: `The region "${values.name}" has been added.` });
      form.reset();
    } else {
      toast({
        title: 'Error',
        description: 'This region already exists in this election.',
        variant: 'destructive',
      });
    }
  };

  const handleRemove = (region: string) => {
    if (!selectedElectionId) return;
    removeElectionRegion(selectedElectionId, region);
    toast({ title: 'Region Removed', description: `The region "${region}" has been removed.`, variant: 'destructive' });
  };

  const currentElection = elections.find(e => e.id === selectedElectionId);

  return (
    <div className="container mx-auto py-8 px-4 space-y-8">
       <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Map /> Manage Election Regions
                </CardTitle>
                <CardDescription>Select an election to view and manage its regions.</CardDescription>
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
      {selectedElectionId && (
        <>
            <Card>
                <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <PlusCircle /> Add New Election Region to {currentElection?.name}
                </CardTitle>
                <CardDescription>Add a new region or constituency for this election.</CardDescription>
                </CardHeader>
                <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-start gap-4">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                        <FormItem className="flex-grow">
                            <FormLabel>Region Name</FormLabel>
                            <FormControl>
                            <Input placeholder="e.g., Bangalore South" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <Button type="submit" className="mt-8">
                        <PlusCircle className="mr-2 h-4 w-4" /> Add Region
                    </Button>
                    </form>
                </Form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Map /> Regions for {currentElection?.name}
                </CardTitle>
                <CardDescription>The list of all available election regions for the selected election.</CardDescription>
                </CardHeader>
                <CardContent>
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Region Name</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {currentElection?.regions.map((region) => (
                        <TableRow key={region}>
                        <TableCell className="font-medium">{region}</TableCell>
                        <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={() => handleRemove(region)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                            <span className="sr-only">Remove Region</span>
                            </Button>
                        </TableCell>
                        </TableRow>
                    ))}
                    {(currentElection?.regions.length === 0) && (
                        <TableRow>
                        <TableCell colSpan={2} className="text-center">No election regions added yet for this election.</TableCell>
                        </TableRow>
                    )}
                    </TableBody>
                </Table>
                </CardContent>
            </Card>
        </>
      )}
    </div>
  );
}
