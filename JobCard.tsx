import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Clock, Briefcase, ChevronRight, Star, Heart, MessageCircle, Send, User, MessageSquare } from 'lucide-react';
import { UserProfile, Job, Reaction, Comment } from '@/types';
import { collection, addDoc, query, where, onSnapshot, deleteDoc, doc, serverTimestamp, getDoc } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { auth, db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { toast } from 'sonner';

interface JobCardProps {
  job: Job;
  onApply?: (job: Job) => void;
}

export const JobCard: React.FC<JobCardProps> = ({ job, onApply }) => {
  const [user] = useAuthState(auth);
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  useEffect(() => {
    const reactionsQuery = query(collection(db, 'reactions'), where('jobId', '==', job.id));
    const commentsQuery = query(collection(db, 'comments'), where('jobId', '==', job.id));

    const unsubReactions = onSnapshot(reactionsQuery, (snapshot) => {
      setReactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Reaction)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'reactions');
    });

    const unsubComments = onSnapshot(commentsQuery, (snapshot) => {
      const fetchedComments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Comment));
      setComments(fetchedComments.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'comments');
    });

    return () => {
      unsubReactions();
      unsubComments();
    };
  }, [job.id]);

  const userReaction = reactions.find(r => r.userId === user?.uid);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (user) {
      getDoc(doc(db, 'users', user.uid)).then(snap => {
        if (snap.exists()) setUserProfile(snap.data() as UserProfile);
      });
    }
  }, [user]);

  const matchPercentage = React.useMemo(() => {
    if (!userProfile?.skills || userProfile.skills.length === 0) return 0;
    const matches = job.skillsRequired.filter(skill => 
      userProfile.skills?.some(s => s.toLowerCase() === skill.toLowerCase())
    ).length;
    return Math.round((matches / job.skillsRequired.length) * 100);
  }, [userProfile, job.skillsRequired]);

  const toggleReaction = async () => {
    if (!user) {
      toast.error('Please sign in to react');
      return;
    }

    try {
      if (userReaction) {
        await deleteDoc(doc(db, 'reactions', userReaction.id));
      } else {
        await addDoc(collection(db, 'reactions'), {
          jobId: job.id,
          userId: user.uid,
          type: 'like'
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'reactions');
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim()) return;

    setIsSubmittingComment(true);
    try {
      await addDoc(collection(db, 'comments'), {
        jobId: job.id,
        userId: user.uid,
        userName: user.displayName || 'Anonymous',
        userPhoto: user.photoURL,
        text: newComment.trim(),
        createdAt: serverTimestamp()
      });
      setNewComment('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'comments');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -5 }}
      className="glass-dark border-white/10 p-6 rounded-3xl group relative overflow-hidden flex flex-col h-full"
    >
      <div className="absolute top-0 right-0 p-4 flex flex-col items-end gap-2">
        {job.noDegreeRequired && (
          <Badge className="bg-green-500/20 text-green-400 border-green-500/30 backdrop-blur-sm">
            No Degree Required
          </Badge>
        )}
        {user && matchPercentage > 0 && (
          <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 backdrop-blur-sm">
            {matchPercentage}% Skill Match
          </Badge>
        )}
      </div>

      <div className="flex items-start gap-4 mb-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center border border-white/10 shadow-inner overflow-hidden shrink-0">
          {job.companyLogo ? (
            <img src={job.companyLogo} alt={job.companyName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <Briefcase className="text-slate-500 w-6 h-6" />
          )}
        </div>
        <div className="min-w-0">
          <h3 className="text-xl font-bold text-foreground group-hover:text-blue-400 transition-colors truncate">
            {job.title}
          </h3>
          <p className="text-muted-foreground font-medium truncate">{job.companyName}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mb-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-blue-400" />
          {job.location}
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-purple-400" />
          {job.createdAt?.seconds ? formatDistanceToNow(new Date(job.createdAt.seconds * 1000)) + ' ago' : 'Just now'}
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6">
        <Badge variant="outline" className="bg-blue-500/5 text-blue-400 border-blue-500/20">
          {job.category}
        </Badge>
        {job.salary && (
          <Badge variant="outline" className="bg-emerald-500/5 text-emerald-400 border-emerald-500/20">
            {job.salary}
          </Badge>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {job.skillsRequired.slice(0, 3).map((skill) => (
          <Badge key={skill} variant="secondary" className="bg-white/5 text-slate-300 border-white/10">
            {skill}
          </Badge>
        ))}
      </div>

      <div className="flex items-center gap-4 mb-6">
        <button 
          onClick={toggleReaction}
          className={`flex items-center gap-1.5 text-sm transition-colors ${userReaction ? 'text-pink-500' : 'text-slate-400 hover:text-white'}`}
        >
          <Heart className={`w-5 h-5 ${userReaction ? 'fill-current' : ''}`} />
          {reactions.length}
        </button>
        <div className="flex items-center gap-1.5 text-sm text-slate-400">
          <MessageCircle className="w-5 h-5" />
          {comments.length}
        </div>
      </div>

      <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5 gap-2">
        <Dialog>
          <DialogTrigger
            render={
              <Button variant="ghost" className="text-slate-400 hover:text-white hover:bg-white/5 rounded-xl px-3">
                Details
              </Button>
            }
          />
          <DialogContent className="glass-dark border-white/10 text-white max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
            <DialogHeader className="p-6 border-b border-white/10">
              <DialogTitle className="text-2xl font-bold flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center border border-white/10 shrink-0">
                  <Briefcase className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <div>{job.title}</div>
                  <div className="text-sm font-normal text-slate-400">{job.companyName}</div>
                </div>
              </DialogTitle>
            </DialogHeader>
            
            <ScrollArea className="flex-1 p-6">
              <div className="space-y-8">
                <div>
                  <h4 className="text-lg font-bold mb-3 flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-400" />
                    Description
                  </h4>
                  <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{job.description}</p>
                </div>

                <div>
                  <h4 className="text-lg font-bold mb-3">Required Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {job.skillsRequired.map(skill => (
                      <Badge key={skill} className="bg-blue-500/10 text-blue-400 border-blue-500/20">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-white/10">
                  <h4 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <MessageCircle className="w-5 h-5 text-purple-400" />
                    Comments ({comments.length})
                  </h4>
                  
                  <form onSubmit={handleAddComment} className="flex gap-3 mb-8">
                    <Avatar className="w-10 h-10 border border-white/10">
                      <AvatarImage src={user?.photoURL || ''} />
                      <AvatarFallback className="bg-slate-800"><User className="w-5 h-5" /></AvatarFallback>
                    </Avatar>
                    <div className="flex-1 relative">
                      <Input 
                        placeholder="Add a comment..." 
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        className="glass border-white/10 text-white pr-12 h-10 rounded-xl"
                      />
                      <Button 
                        type="submit" 
                        size="icon" 
                        disabled={isSubmittingComment || !newComment.trim()}
                        className="absolute right-1 top-1 h-8 w-8 bg-blue-600 hover:bg-blue-500 rounded-lg"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </form>

                  <div className="space-y-6">
                    {comments.map(comment => (
                      <div key={comment.id} className="flex gap-4">
                        <Avatar className="w-10 h-10 border border-white/10 shrink-0">
                          <AvatarImage src={comment.userPhoto} />
                          <AvatarFallback className="bg-slate-800">{comment.userName[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-sm">{comment.userName}</span>
                            <span className="text-xs text-slate-500">
                              {comment.createdAt?.seconds ? formatDistanceToNow(new Date(comment.createdAt.seconds * 1000)) + ' ago' : 'Just now'}
                            </span>
                          </div>
                          <p className="text-slate-300 text-sm leading-relaxed">{comment.text}</p>
                        </div>
                      </div>
                    ))}
                    {comments.length === 0 && (
                      <div className="text-center py-10 text-slate-500 italic">
                        No comments yet. Be the first to share your thoughts!
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </ScrollArea>
            
            <div className="p-6 border-t border-white/10 bg-slate-950/50 flex items-center justify-between gap-4">
              <span className="text-xl font-bold text-foreground">{job.salary || 'Competitive'}</span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="glass border-white/10 text-foreground rounded-xl"
                  onClick={() => {
                    if (!user) {
                      toast.error('Please sign in to message employers');
                      return;
                    }
                    // In a real app, this would navigate to messages and open/create a conversation
                    toast.success('Conversation started! Check your messages.');
                  }}
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Contact
                </Button>
                <Button
                  onClick={() => onApply?.(job)}
                  className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl px-8"
                >
                  Apply Now
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Button
          onClick={() => onApply?.(job)}
          className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl group/btn shrink-0"
        >
          Apply
          <ChevronRight className="w-4 h-4 ml-1 group-hover/btn:translate-x-1 transition-transform" />
        </Button>
      </div>
    </motion.div>
  );
};
