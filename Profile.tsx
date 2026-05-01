import React, { useEffect, useState } from 'react';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { UserProfile } from '@/types';
import { useAuthState } from 'react-firebase-hooks/auth';
import { motion } from 'motion/react';
import { User, MapPin, Mail, Calendar, Edit3, Save, Plus, X, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export const Profile: React.FC = () => {
  const [user] = useAuthState(auth);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<UserProfile | null>(null);
  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as UserProfile;
          setProfile(data);
          setEditedProfile(data);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  const handleSave = async () => {
    if (!user || !editedProfile) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        ...editedProfile,
      });
      setProfile(editedProfile);
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    }
  };

  const addSkill = () => {
    if (!newSkill || !editedProfile) return;
    if (editedProfile.skills?.includes(newSkill)) return;
    setEditedProfile({
      ...editedProfile,
      skills: [...(editedProfile.skills || []), newSkill],
    });
    setNewSkill('');
  };

  const removeSkill = (skill: string) => {
    if (!editedProfile) return;
    setEditedProfile({
      ...editedProfile,
      skills: editedProfile.skills?.filter(s => s !== skill),
    });
  };

  if (loading) return <div className="pt-32 text-center text-foreground">Loading profile...</div>;
  if (!profile) return <div className="pt-32 text-center text-foreground">Profile not found.</div>;

  return (
    <div className="pt-32 pb-20 px-4 max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-dark rounded-[3rem] border-white/10 overflow-hidden"
      >
        <div className="h-48 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 relative">
          <div className="absolute -bottom-16 left-8 sm:left-12">
            <Avatar className="w-32 h-32 border-4 border-background shadow-2xl">
              <AvatarImage src={profile.photoURL || ''} />
              <AvatarFallback className="bg-slate-800 text-4xl text-white">
                {profile.displayName?.[0] || profile.email?.[0]}
              </AvatarFallback>
            </Avatar>
          </div>
          <div className="absolute bottom-4 right-8">
            <Button
              onClick={() => isEditing ? handleSave() : setIsEditing(true)}
              className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border-white/20 rounded-xl gap-2"
            >
              {isEditing ? <Save className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
              {isEditing ? 'Save Changes' : 'Edit Profile'}
            </Button>
          </div>
        </div>

        <div className="pt-20 pb-12 px-8 sm:px-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-1">
                {isEditing ? (
                  <Input
                    value={editedProfile?.displayName || ''}
                    onChange={e => setEditedProfile(p => p ? { ...p, displayName: e.target.value } : null)}
                    className="glass border-white/10 text-foreground text-2xl font-bold h-auto py-1"
                  />
                ) : (
                  profile.displayName || 'Anonymous User'
                )}
              </h1>
              <div className="flex items-center gap-4 text-muted-foreground text-sm">
                <div className="flex items-center gap-1">
                  <Mail className="w-4 h-4" />
                  {profile.email}
                </div>
                <div className="flex items-center gap-1">
                  <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20 capitalize">
                    {profile.role}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="md:col-span-2 space-y-8">
              <section>
                <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-blue-400" />
                  About Me
                </h3>
                {isEditing ? (
                  <textarea
                    value={editedProfile?.bio || ''}
                    onChange={e => setEditedProfile(p => p ? { ...p, bio: e.target.value } : null)}
                    className="w-full glass border-white/10 rounded-2xl p-4 text-foreground min-h-[120px] focus:ring-blue-500 outline-none"
                    placeholder="Tell us about yourself..."
                  />
                ) : (
                  <p className="text-muted-foreground leading-relaxed">
                    {profile.bio || "No bio added yet. Tell employers about your journey!"}
                  </p>
                )}
              </section>

              <section>
                <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-purple-400" />
                  Location & Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="glass-dark p-4 rounded-2xl border-white/5">
                    <label className="text-xs text-muted-foreground uppercase font-bold mb-1 block">Location</label>
                    {isEditing ? (
                      <Input
                        value={editedProfile?.location || ''}
                        onChange={e => setEditedProfile(p => p ? { ...p, location: e.target.value } : null)}
                        className="glass border-white/10 text-foreground h-8"
                      />
                    ) : (
                      <div className="text-foreground">{profile.location || 'Not specified'}</div>
                    )}
                  </div>
                  <div className="glass-dark p-4 rounded-2xl border-white/5">
                    <label className="text-xs text-muted-foreground uppercase font-bold mb-1 block">Age</label>
                    {isEditing ? (
                      <Input
                        type="number"
                        value={editedProfile?.age || ''}
                        onChange={e => setEditedProfile(p => p ? { ...p, age: parseInt(e.target.value) } : null)}
                        className="glass border-white/10 text-foreground h-8"
                      />
                    ) : (
                      <div className="text-foreground">{profile.age || 'Not specified'}</div>
                    )}
                  </div>
                </div>
              </section>

              <section>
                <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-emerald-400" />
                  Experience
                </h3>
                <div className="space-y-4">
                  <div className="glass-dark p-6 rounded-2xl border-white/5">
                    <h4 className="font-bold text-foreground mb-1">Volunteer Tutor</h4>
                    <p className="text-xs text-blue-400 mb-2">Community Center • 2023 - Present</p>
                    <p className="text-sm text-muted-foreground">Helping younger students with math and science homework twice a week.</p>
                  </div>
                  <div className="glass-dark p-6 rounded-2xl border-white/5">
                    <h4 className="font-bold text-foreground mb-1">Part-time Sales Assistant</h4>
                    <p className="text-xs text-blue-400 mb-2">Local Bookstore • 2022 - 2023</p>
                    <p className="text-sm text-muted-foreground">Managed inventory and assisted customers with finding books.</p>
                  </div>
                </div>
              </section>
            </div>

            <div className="space-y-8">
              <section>
                <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-pink-400" />
                  Skills
                </h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  {(isEditing ? editedProfile?.skills : profile.skills)?.map(skill => (
                    <Badge key={skill} className="bg-white/5 text-muted-foreground border-white/10 py-1.5 px-3 rounded-lg flex items-center gap-1">
                      {skill}
                      {isEditing && (
                        <X className="w-3 h-3 cursor-pointer hover:text-red-400" onClick={() => removeSkill(skill)} />
                      )}
                    </Badge>
                  ))}
                </div>
                {isEditing && (
                  <div className="flex gap-2">
                    <Input
                      value={newSkill}
                      onChange={e => setNewSkill(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && addSkill()}
                      placeholder="Add a skill..."
                      className="glass border-white/10 text-foreground h-10"
                    />
                    <Button onClick={addSkill} size="icon" className="bg-blue-600 hover:bg-blue-500 shrink-0">
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
