import React, { useState } from 'react';
import { auth, db } from '@/lib/firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Briefcase, GraduationCap, Chrome } from 'lucide-react';
import { toast } from 'sonner';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async (role: 'student' | 'employer') => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if user profile exists
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          role: role,
          createdAt: new Date().toISOString(),
        });
        toast.success(`Welcome to SkillUp, ${user.displayName}!`);
      } else {
        toast.success(`Welcome back, ${user.displayName}!`);
      }
      onClose();
    } catch (error: any) {
      console.error('Auth Error:', error);
      toast.error(error.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="glass-dark border-white/10 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold text-center mb-2">Join SkillUp</DialogTitle>
          <DialogDescription className="text-slate-400 text-center">
            Connect with opportunities based on your skills, not your degree.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-6">
          <div className="grid grid-cols-1 gap-4">
            <Button
              variant="outline"
              className="h-24 glass hover:bg-white/20 border-white/10 flex flex-col gap-2 group transition-all"
              onClick={() => handleGoogleSignIn('student')}
              disabled={loading}
            >
              <GraduationCap className="w-8 h-8 text-blue-400 group-hover:scale-110 transition-transform" />
              <div className="text-center">
                <div className="font-semibold">I'm a Student</div>
                <div className="text-xs text-slate-400">Looking for opportunities</div>
              </div>
            </Button>

            <Button
              variant="outline"
              className="h-24 glass hover:bg-white/20 border-white/10 flex flex-col gap-2 group transition-all"
              onClick={() => handleGoogleSignIn('employer')}
              disabled={loading}
            >
              <Briefcase className="w-8 h-8 text-purple-400 group-hover:scale-110 transition-transform" />
              <div className="text-center">
                <div className="font-semibold">I'm an Employer</div>
                <div className="text-xs text-slate-400">Looking for talent</div>
              </div>
            </Button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-slate-950 px-2 text-slate-500">Secure Authentication</span>
            </div>
          </div>

          <p className="text-center text-xs text-slate-500">
            By signing in, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
