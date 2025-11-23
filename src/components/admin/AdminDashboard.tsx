
'use client';

import { useAuth, Election } from '@/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BarChart2, Users, UserPlus, Shield, Megaphone, ArrowRight, Map } from 'lucide-react';
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Bar } from 'recharts';

const menuItems = [
  { href: '/admin/voters', label: 'Voter Management', icon: UserPlus, description: 'Add, remove, and manage registered voters.' },
  { href: '/admin/elections', label: 'Election Management', icon: BarChart2, description: 'Create new elections and see live results.' },
  { href: '/admin/candidates', label: 'Candidate Management', icon: Users, description: 'Manage candidates for each election.' },
  { href: '/admin/regions', label: 'Region Management', icon: Map, description: 'Manage election regions for voters.' },
  { href: '/admin/fraud-detection', label: 'Fraud Detection', icon: Shield, description: 'Use AI to analyze voting patterns for fraud.' },
  { href: '/admin/release-results', label: 'Release Results', icon: Megaphone, description: 'Publicly release the official election results.' },
];


export default function AdminDashboard() {
  const { user, elections } = useAuth();

  const getAllCandidatesForChart = (election: Election) => {
      return Object.values(election.candidates).flat();
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-4xl font-bold font-headline">Admin Dashboard</h1>
        <p className="text-lg text-muted-foreground">Welcome, {user?.name}. Manage the election here.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Navigate to different management sections.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {menuItems.map((item) => (
                <Link href={item.href} key={item.href}>
                    <Card className="h-full hover:shadow-lg transition-shadow">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                           <CardTitle className="text-lg font-medium">{item.label}</CardTitle>
                           <item.icon className="h-6 w-6 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                           <p className="text-sm text-muted-foreground">{item.description}</p>
                        </CardContent>
                    </Card>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
            <Card>
                <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <BarChart2 />
                    Election Overview
                </CardTitle>
                <CardDescription>A summary of results from the polls across all elections.</CardDescription>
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
                          <p className="text-muted-foreground">Results for this election have not been released yet.</p>
                        )}
                    </div>
                    );
                })}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
