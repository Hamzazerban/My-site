import React, { useEffect, useState } from 'react';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, query, orderBy, getDocs, where, addDoc, serverTimestamp } from 'firebase/firestore';
import { Job, JobCategory, UserProfile } from '@/types';
import { JobCard } from '@/components/JobCard';
import { Input } from '@/components/ui/input';
import { Search, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { matchJobsWithUser } from '@/services/aiService';
import { toast } from 'sonner';
import { doc, getDoc } from 'firebase/firestore';

export const Jobs: React.FC = () => {
  const [user] = useAuthState(auth);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<JobCategory | 'All'>('All');
  const [matchingIds, setMatchingIds] = useState<string[]>([]);
  const [isMatching, setIsMatching] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (user) {
      getDoc(doc(db, 'users', user.uid)).then(snap => {
        if (snap.exists()) setUserProfile(snap.data() as UserProfile);
      });
    }
  }, [user]);

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        let q = query(collection(db, 'jobs'), orderBy('createdAt', 'desc'));
        
        if (selectedCategory !== 'All') {
          q = query(collection(db, 'jobs'), where('category', '==', selectedCategory), orderBy('createdAt', 'desc'));
        }

        const querySnapshot = await getDocs(q);
        const fetchedJobs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Job));
        setJobs(fetchedJobs);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'jobs');
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [selectedCategory]);

  const handleMagicMatch = async () => {
    if (!user || !userProfile) {
      toast.error('Please sign in and complete your profile first');
      return;
    }

    setIsMatching(true);
    try {
      const ids = await matchJobsWithUser(jobs, userProfile);
      setMatchingIds(ids);
      if (ids.length > 0) {
        toast.success(`Found ${ids.length} jobs that match your skills!`);
      } else {
        toast.info('No perfect matches found. Try adding more skills to your profile!');
      }
    } catch (error) {
      toast.error('AI Matching failed. Please try again later.');
    } finally {
      setIsMatching(false);
    }
  };

  const handleApply = async (job: Job) => {
    if (!user) {
      toast.error('Please sign in to apply');
      return;
    }

    try {
      // Check if already applied
      const appQ = query(
        collection(db, 'applications'),
        where('jobId', '==', job.id),
        where('studentUid', '==', user.uid)
      );
      const appSnap = await getDocs(appQ);
      if (!appSnap.empty) {
        toast.error('You have already applied for this job');
        return;
      }

      await addDoc(collection(db, 'applications'), {
        jobId: job.id,
        studentUid: user.uid,
        status: 'pending',
        createdAt: serverTimestamp(),
      });

      // Create notification for job author
      await addDoc(collection(db, 'notifications'), {
        userId: job.authorUid,
        title: 'New Application',
        message: `${user.displayName || 'A student'} applied for your role: ${job.title}`,
        type: 'application',
        read: false,
        createdAt: serverTimestamp(),
      });

      toast.success('Application sent successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'applications');
    }
  };

  const filteredJobs = jobs.filter(job => 
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.skillsRequired.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
  ).sort((a, b) => {
    // Boost matching IDs to the top
    const aMatch = matchingIds.indexOf(a.id);
    const bMatch = matchingIds.indexOf(b.id);
    if (aMatch !== -1 && bMatch !== -1) return aMatch - bMatch;
    if (aMatch !== -1) return -1;
    if (bMatch !== -1) return 1;
    return 0;
  });

  const categories: (JobCategory | 'All')[] = ['All', 'Restaurant', 'Company', 'Freelance', 'Other'];

  return (
    <div className="pt-32 pb-20 px-4 max-w-7xl mx-auto">
      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">Find Your Next Gig</h1>
          <p className="text-muted-foreground">Browse through hundreds of beginner-friendly opportunities.</p>
        </div>
        <Button 
          onClick={handleMagicMatch}
          disabled={isMatching || jobs.length === 0}
          className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white rounded-2xl h-14 px-8 font-bold shadow-xl shadow-blue-500/20 hover:scale-105 transition-all"
        >
          {isMatching ? (
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
          ) : (
            <Sparkles className="w-5 h-5 mr-2" />
          )}
          {isMatching ? 'Matching...' : 'Magic Match'}
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-6 mb-12">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input
            placeholder="Search by title, company, or skills..."
            className="glass-dark border-white/10 pl-12 h-14 rounded-2xl text-foreground focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
          {categories.map(cat => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? 'default' : 'outline'}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-xl h-14 px-6 whitespace-nowrap ${
                selectedCategory === cat 
                ? 'bg-blue-600 hover:bg-blue-500 text-white' 
                : 'glass hover:bg-white/10 text-muted-foreground border-white/10'
              }`}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-80 glass-dark rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : filteredJobs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredJobs.map(job => (
            <div key={job.id} className="relative">
              {matchingIds.includes(job.id) && (
                <div className="absolute -top-3 -right-3 z-20 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg border border-white/20 animate-bounce">
                  TOP MATCH ⚡️
                </div>
              )}
              <JobCard job={job} onApply={handleApply} />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-32 glass-dark rounded-[3rem] border-white/10">
          <div className="w-20 h-20 bg-slate-900 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search className="text-muted-foreground w-10 h-10" />
          </div>
          <h3 className="text-2xl font-bold text-foreground mb-2">No jobs found</h3>
          <p className="text-muted-foreground">Try adjusting your search or filters to find more results.</p>
        </div>
      )}
    </div>
  );
};
