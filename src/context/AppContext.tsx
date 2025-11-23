
"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export type User = {
  name: string;
  voterId: string;
  adharNo?: string;
  address: string;
  email?: string;
  mobileNo?: string;
  electionRegion?: string;
  nationality?: string;
  profilePhotoUrl?: string; 
  imageHint?: string;
};

type Role = 'voter' | 'admin';

export type Candidate = {
  id: string;
  name: string;
  party: string;
  votes: number;
  imageUrl: string;
  imageHint: string;
  partyLogoUrl: string;
  partyLogoHint: string;
  adharNo: string;
  voterId: string;
  panNo: string;
  district: string;
  taluk: string;
  nativePlace: string;
  nationality: string;
};

export type Election = {
    id: string;
    name: string;
    candidates: { [region: string]: Candidate[] };
    regions: string[];
    resultsReleased: boolean;
    resultDate?: Date;
}

type Vote = {
  voterAddress: string;
  electionId: string;
  candidateId: string;
  region: string;
};

export type VoterRegistration = {
    name: string;
    voterId: string;
    adharNo: string;
    mobileNo: string;
    address: string;
    electionRegion: string;
    nationality: string;
    profilePhotoUrl: string;
    imageHint: string;
};

type AdminRegistration = {
    adminId: string;
    email: string;
    mobileNo: string;
};

type RegistrationDetails = VoterRegistration | AdminRegistration;

type CandidateRegistration = Omit<Candidate, 'id' | 'votes' | 'imageUrl' | 'imageHint' | 'partyLogoUrl' | 'partyLogoHint'>;

type AppContextType = {
  user: User | null;
  role: Role | null;
  voters: User[];
  elections: Election[];
  allElectionRegions: string[];
  votes: Vote[];
  login: (identifier: string, role: Role) => boolean;
  logout: () => void;
  register: (details: RegistrationDetails, role: Role) => boolean;
  addVoter: (details: VoterRegistration) => boolean;
  removeVoter: (voterId: string) => boolean;
  addElection: (name: string) => void;
  addCandidate: (electionId: string, region: string, candidateData: CandidateRegistration, imageUrl: string, partyLogoUrl: string) => void;
  removeCandidate: (electionId: string, region: string, candidateId: string) => void;
  castVote: (electionId: string, candidateId: string) => void;
  hasVotedForElection: (electionId: string) => boolean;
  releaseResults: (electionId: string) => void;
  announceResultDate: (electionId: string, date: Date) => void;
  loading: boolean;
  findUserByVoterId: (voterId: string, role: Role) => User | undefined;
  addElectionRegion: (electionId: string, region: string) => boolean;
  removeElectionRegion: (electionId: string, region: string) => void;
};

export const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [voters, setVoters] = useState<User[]>([]);
  const [admins, setAdmins] = useState<User[]>([]);
  const [elections, setElections] = useState<Election[]>([]);
  const [votes, setVotes] = useState<Vote[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const allElectionRegions = React.useMemo(() => {
    const allRegions = new Set<string>();
    elections.forEach(election => {
        election.regions.forEach(region => {
            allRegions.add(region);
        });
    });
    return Array.from(allRegions);
  }, [elections]);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user');
      const storedRole = localStorage.getItem('role') as Role | null;
      if (storedUser && storedRole) {
        setUser(JSON.parse(storedUser));
        setRole(storedRole);
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
    }
    setLoading(false);
  }, []);

  const findUserByVoterId = (voterId: string, userRole: Role) => {
    const userList = userRole === 'admin' ? admins : voters;
    return userList.find(u => u.voterId === voterId);
  }

  const login = (identifier: string, userRole: Role) => {
    const foundUser = findUserByVoterId(identifier, userRole);

    if (foundUser) {
      setUser(foundUser);
      setRole(userRole);
      localStorage.setItem('user', JSON.stringify(foundUser));
      localStorage.setItem('role', userRole);
      router.push(userRole === 'admin' ? '/admin/dashboard' : '/dashboard');
      return true;
    }
    return false;
  };

  const register = (details: RegistrationDetails, userRole: Role) => {
    if (userRole !== 'admin') return false;

    const adminDetails = details as AdminRegistration;
    if(admins.some(u => u.voterId === adminDetails.adminId || ('email' in details && u.email === details.email) || ('mobileNo' in details && u.mobileNo === details.mobileNo))){
        return false;
    }
    const newId = adminDetails.adminId;
    const newAdmin: User = {
        name: `Admin ${newId}`,
        voterId: newId,
        address: '0x' + [...Array(40)].map(() => Math.floor(Math.random() * 16).toString(16)).join(''),
        email: 'email' in details ? details.email : '',
        mobileNo: 'mobileNo' in details ? details.mobileNo : '',
        nationality: 'Indian'
    };

    setAdmins([...admins, newAdmin]);
    return true;
  };

  const addVoter = (details: VoterRegistration) => {
    if (voters.some(v => v.voterId === details.voterId || v.adharNo === details.adharNo || v.mobileNo === details.mobileNo)) {
      return false;
    }
    const newVoter: User = {
      name: details.name,
      voterId: details.voterId,
      adharNo: details.adharNo,
      address: '0x' + [...Array(40)].map(() => Math.floor(Math.random() * 16).toString(16)).join(''),
      mobileNo: details.mobileNo,
      electionRegion: details.electionRegion,
      nationality: details.nationality,
      profilePhotoUrl: details.profilePhotoUrl,
      imageHint: details.imageHint,
    };
    setVoters([...voters, newVoter]);
    return true;
  };

  const removeVoter = (voterId: string) => {
    const voterExists = voters.some(v => v.voterId === voterId);
    if (!voterExists) {
        return false;
    }
    setVoters(voters.filter(v => v.voterId !== voterId));
    return true;
  };

  const logout = () => {
    setUser(null);
    setRole(null);
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    router.push('/login');
  };

  const addElection = (name: string) => {
      const newElection: Election = {
          id: name.toLowerCase().replace(/\s/g, '-') + '-' + Date.now(),
          name,
          candidates: {},
          regions: [],
          resultsReleased: false
      };
      setElections([...elections, newElection]);
  }

  const addCandidate = (electionId: string, region: string, candidateData: CandidateRegistration, imageUrl: string, partyLogoUrl: string) => {
    const newCandidate: Candidate = {
      id: (Math.random() + 1).toString(36).substring(7),
      ...candidateData,
      votes: 0,
      imageUrl,
      imageHint: 'candidate photo',
      partyLogoUrl,
      partyLogoHint: 'party logo'
    };
    setElections(elections.map(e => {
        if (e.id === electionId) {
            const updatedCandidates = { ...e.candidates };
            if (!updatedCandidates[region]) {
                updatedCandidates[region] = [];
            }
            updatedCandidates[region].push(newCandidate);
            return { ...e, candidates: updatedCandidates };
        }
        return e;
    }));
  };

  const removeCandidate = (electionId: string, region: string, candidateId: string) => {
    setElections(elections.map(e => {
        if (e.id === electionId) {
             const updatedCandidates = { ...e.candidates };
             if (updatedCandidates[region]) {
                updatedCandidates[region] = updatedCandidates[region].filter(c => c.id !== candidateId);
             }
             return { ...e, candidates: updatedCandidates };
        }
        return e;
    }));
  };

  const addElectionRegion = (electionId: string, region: string) => {
    let success = false;
    setElections(elections.map(e => {
        if (e.id === electionId) {
            if (e.regions.includes(region)) {
                return e;
            }
            success = true;
            return { ...e, regions: [...e.regions, region] };
        }
        return e;
    }));
    return success;
  };

  const removeElectionRegion = (electionId: string, region: string) => {
    setElections(elections.map(e => {
        if (e.id === electionId) {
            return { ...e, regions: e.regions.filter(r => r !== region) };
        }
        return e;
    }));
  };

  const castVote = (electionId: string, candidateId: string) => {
    if (!user || hasVotedForElection(electionId) || !user.electionRegion) return;
    setVotes([...votes, { voterAddress: user.address, electionId, candidateId, region: user.electionRegion }]);
  };

  const hasVotedForElection = (electionId: string) => {
      if (!user) return false;
      return votes.some(v => v.electionId === electionId && v.voterAddress === user.address);
  }

  const releaseResults = (electionId: string) => {
    setElections(elections.map(e => {
        if (e.id === electionId) {
            const newCandidates = { ...e.candidates };
            for (const region in newCandidates) {
                newCandidates[region] = newCandidates[region].map(candidate => {
                    const voteCount = votes.filter(v => v.electionId === electionId && v.candidateId === candidate.id).length;
                    return { ...candidate, votes: voteCount };
                });
            }
            return { ...e, candidates: newCandidates, resultsReleased: true };
        }
        return e;
    }));
  };

  const announceResultDate = (electionId: string, date: Date) => {
    setElections(elections.map(e =>
        e.id === electionId ? { ...e, resultDate: date } : e
    ));
  };

  const value: AppContextType = {
    user,
    role,
    voters,
    elections,
    allElectionRegions,
    votes,
    login,
    logout,
    register,
    addVoter,
    removeVoter,
    addElection,
    addCandidate,
    removeCandidate,
    castVote,
    hasVotedForElection,
    releaseResults,
    announceResultDate,
    loading,
    findUserByVoterId,
    addElectionRegion,
    removeElectionRegion,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AppProvider');
  }
  return context;
};
