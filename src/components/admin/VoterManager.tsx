
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth, User } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { PlusCircle, UserPlus, FileDown, Loader2, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';
import Image from 'next/image';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '../ui/dialog';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const voterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  voterId: z.string().min(6, 'Voter ID must be at least 6 characters.'),
  adharNo: z.string().length(12, 'Aadhaar Number must be 12 digits.'),
  mobileNo: z.string().min(10, 'Mobile number must be at least 10 digits.'),
  address: z.string().min(10, 'Address must be at least 10 characters.'),
  electionRegion: z.string({ required_error: 'Please select an election region.'}),
  nationality: z.string().min(2, 'Nationality is required.'),
  profilePhoto: z.any().refine(file => file, 'A profile photo is required.'),
});

const removeVoterSchema = z.object({
  voterId: z.string().min(1, 'Voter ID is required.'),
});


const adminAuthSchema = z.object({
    adminId: z.string().min(1, 'Admin ID is required.'),
});

export default function VoterManager() {
  const { voters, addVoter, removeVoter, elections, user: adminUser } = useAuth();
  const { toast } = useToast();
  const [profilePhotoPreview, setProfilePhotoPreview] = useState<string | null>(null);
  const [selectedElectionId, setSelectedElectionId] = useState<string | null>(null);
  const [isPdfDialogOpen, setIsPdfDialogOpen] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const form = useForm<z.infer<typeof voterSchema>>({
    resolver: zodResolver(voterSchema),
    defaultValues: { name: '', voterId: '', adharNo: '', mobileNo: '', address: '', profilePhoto: null, nationality: '' },
  });

  const removeForm = useForm<z.infer<typeof removeVoterSchema>>({
    resolver: zodResolver(removeVoterSchema),
    defaultValues: { voterId: '' },
  });


   const adminAuthForm = useForm<z.infer<typeof adminAuthSchema>>({
    resolver: zodResolver(adminAuthSchema),
    defaultValues: { adminId: '' },
  });

  
  const handleProfilePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      form.setValue('profilePhoto', file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onAddSubmit = (values: z.infer<typeof voterSchema>) => {
    if (!profilePhotoPreview) {
        toast({ title: 'Error', description: 'Please upload a profile photo.', variant: 'destructive'});
        return;
    }

    const { profilePhoto, ...voterData } = values;
    const success = addVoter({ 
        ...voterData, 
        profilePhotoUrl: profilePhotoPreview, 
        imageHint: 'voter photo'
    });

    if (success) {
      toast({ title: 'Voter Added', description: `${values.name} has been added.` });
      form.reset();
      setProfilePhotoPreview(null);
      setSelectedElectionId(null);
    } else {
      toast({
        title: 'Error',
        description: 'A voter with this Voter ID, Aadhaar No, or Mobile No already exists.',
        variant: 'destructive',
      });
    }
  };

  const onRemoveSubmit = (values: z.infer<typeof removeVoterSchema>) => {
    const success = removeVoter(values.voterId);
    if (success) {
      toast({ title: 'Voter Removed', description: `Voter with ID ${values.voterId} has been removed.` });
      removeForm.reset();
    } else {
      toast({
        title: 'Error',
        description: 'No voter found with this ID.',
        variant: 'destructive',
      });
    }
  };

  const generatePdf = async () => {
    setIsGeneratingPdf(true);
    toast({ title: 'Generating PDF...', description: 'Please wait while the voter list is being generated.' });

    setTimeout(() => {
        const doc = new jsPDF();
        const groupedVoters: { [key: string]: User[] } = {};

        voters.forEach(voter => {
            const region = voter.electionRegion || 'Unassigned';
            if (!groupedVoters[region]) {
            groupedVoters[region] = [];
            }
            groupedVoters[region].push(voter);
        });

        doc.text('Registered Voter List', 14, 16);
        let firstPage = true;

        Object.keys(groupedVoters).forEach(region => {
            if (!firstPage) {
                doc.addPage();
            }
            
            doc.setFontSize(14);
            doc.text(`Region: ${region}`, 14, 20);

            const tableData = groupedVoters[region].map(v => {
                return [
                    '', // Placeholder for image
                    v.name,
                    v.voterId,
                    v.adharNo,
                    v.mobileNo,
                    v.address,
                ];
            });

            autoTable(doc, {
                startY: 25,
                head: [['Photo', 'Name', 'Voter ID', 'Aadhaar No', 'Mobile No', 'Address']],
                body: tableData,
                theme: 'striped',
                headStyles: { fillColor: [41, 128, 185] },
                columnStyles: { 0: { cellWidth: 20 } },
                didDrawCell: (data) => {
                    if (data.section === 'body' && data.column.index === 0) {
                        const voter = groupedVoters[region][data.row.index];
                        if (voter.profilePhotoUrl) {
                            doc.addImage(voter.profilePhotoUrl, 'JPEG', data.cell.x + 2, data.cell.y + 2, 15, 15);
                        }
                    }
                },
                rowPageBreak: 'auto',
                bodyStyles: { minCellHeight: 20 }
            });
            firstPage = false;
        });

        doc.save('voter_list.pdf');
        setIsGeneratingPdf(false);
        setIsPdfDialogOpen(false);
        adminAuthForm.reset();
        toast({ title: 'PDF Generated', description: 'Voter list has been downloaded.' });
    }, 1500);
  };
  
  const handlePdfGeneration = (values: z.infer<typeof adminAuthSchema>) => {
    if (values.adminId !== adminUser?.voterId) {
      toast({
        title: 'Authentication Failed',
        description: 'The Admin ID you entered is incorrect.',
        variant: 'destructive',
      });
      return;
    }
    generatePdf();
  };
  
  const currentElection = elections.find(e => e.id === selectedElectionId);

  return (
    <div className="container mx-auto py-8 px-4 space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus /> Add New Voter
          </CardTitle>
          <CardDescription>Enter the details for a new voter. Start by selecting an election.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onAddSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormItem>
                      <FormLabel>Election</FormLabel>
                      <Select 
                        value={selectedElectionId || ''} 
                        onValueChange={(value) => {
                          setSelectedElectionId(value);
                          form.reset({ ...form.getValues(), electionRegion: '' });
                        }}
                      >
                          <FormControl>
                              <SelectTrigger>
                                  <SelectValue placeholder="First, select an election" />
                              </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                              {elections.map(election => (
                                  <SelectItem key={election.id} value={election.id}>{election.name}</SelectItem>
                              ))}
                          </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                    <FormField
                        control={form.control}
                        name="electionRegion"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Election Region</FormLabel>
                                <Select 
                                  onValueChange={field.onChange} 
                                  value={field.value} 
                                  disabled={!selectedElectionId}
                                >
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select an election region" />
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
                            <FormLabel>Full Name</FormLabel>
                            <FormControl>
                            <Input placeholder="e.g., John Doe" {...field} />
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
                            <Input placeholder="e.g., ABC1234567" {...field} />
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
                        name="mobileNo"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Mobile Number</FormLabel>
                            <FormControl>
                            <Input placeholder="e.g., +11234567890" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="address"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Address</FormLabel>
                            <FormControl>
                            <Input placeholder="Voter's full address" {...field} />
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
                        name="profilePhoto"
                        render={() => (
                            <FormItem>
                            <FormLabel>Voter Profile Photo</FormLabel>
                            <FormControl>
                                <Input type="file" accept="image/*" onChange={handleProfilePhotoChange} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     {profilePhotoPreview && (
                        <div className="flex flex-col items-center">
                            <p className="text-sm font-medium mb-2">Profile Photo Preview</p>
                            <Image src={profilePhotoPreview} alt="Voter photo preview" width={100} height={100} className="rounded-full object-cover" />
                        </div>
                    )}
                </div>
              <Button type="submit">
                <PlusCircle className="mr-2 h-4 w-4" /> Add Voter
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trash2 /> Remove Voter
          </CardTitle>
          <CardDescription>Enter the Voter ID of the voter you wish to remove from the system.</CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...removeForm}>
                <form onSubmit={removeForm.handleSubmit(onRemoveSubmit)} className="flex items-end gap-4">
                    <FormField
                        control={removeForm.control}
                        name="voterId"
                        render={({ field }) => (
                            <FormItem className="flex-grow">
                                <FormLabel>Voter ID</FormLabel>
                                <FormControl>
                                    <Input placeholder="Enter Voter ID to remove" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="submit" variant="destructive">
                        <Trash2 className="mr-2 h-4 w-4" /> Remove Voter
                    </Button>
                </form>
            </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileDown /> Generate Voter Reports
          </CardTitle>
          <CardDescription>Generate a PDF document of all registered voters, grouped by their election region.</CardDescription>
        </CardHeader>
        <CardContent>
            <Dialog open={isPdfDialogOpen} onOpenChange={setIsPdfDialogOpen}>
                <DialogTrigger asChild>
                    <Button>
                        <FileDown className="mr-2 h-4 w-4" />
                        Generate & Download Voter List PDF
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Admin Authentication</DialogTitle>
                        <DialogDescription>
                            To generate the voter report, please confirm your identity by entering your Admin ID.
                        </DialogDescription>
                    </DialogHeader>
                    <Form {...adminAuthForm}>
                        <form onSubmit={adminAuthForm.handleSubmit(handlePdfGeneration)} className="space-y-4">
                             <FormField
                                control={adminAuthForm.control}
                                name="adminId"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Admin ID</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Enter your Admin ID" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button type="button" variant="secondary" disabled={isGeneratingPdf}>Cancel</Button>
                                </DialogClose>
                                <Button type="submit" disabled={isGeneratingPdf}>
                                    {isGeneratingPdf ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                    {isGeneratingPdf ? 'Generating...' : 'Confirm & Generate'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>
        </CardContent>
      </Card>
    </div>
  );
}
