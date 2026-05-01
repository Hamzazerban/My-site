import React, { useState } from 'react';
import { auth, db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Briefcase, MapPin, DollarSign, Tag, FileText, Plus, X, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { JobCategory } from '@/types';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const PostJob: React.FC = () => {
  const [user] = useAuthState(auth);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    companyName: '',
    location: '',
    category: 'Company' as JobCategory,
    description: '',
    salary: '',
    noDegreeRequired: true,
    companyLogo: '',
  });

  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [isGeneratingLogo, setIsGeneratingLogo] = useState(false);

  const generateLogo = async () => {
    if (!formData.companyName) {
      toast.error('Please enter a company name first');
      return;
    }

    setIsGeneratingLogo(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: `Create a minimalist, modern, professional logo for a company named "${formData.companyName}". Use clean lines and a simple color palette. Square aspect ratio.`
      });

      const part = response.candidates[0].content.parts.find(p => p.inlineData);
      if (part) {
        setFormData({ ...formData, companyLogo: `data:image/png;base64,${part.inlineData.data}` });
        toast.success('AI Logo generated!');
      }
    } catch (error) {
      toast.error('Logo generation failed. Please upload manually or use a URL.');
    } finally {
      setIsGeneratingLogo(false);
    }
  };

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!formData.title || !formData.companyName || !formData.description) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'jobs'), {
        ...formData,
        skillsRequired: skills,
        authorUid: user.uid,
        createdAt: serverTimestamp(),
      });
      toast.success('Job posted successfully!');
      navigate('/jobs');
    } catch (error) {
      console.error('Error posting job:', error);
      toast.error('Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  const addSkill = () => {
    if (!newSkill || skills.includes(newSkill)) return;
    setSkills([...skills, newSkill]);
    setNewSkill('');
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill));
  };

  return (
    <div className="pt-32 pb-20 px-4 max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-dark rounded-[3rem] border-white/10 p-8 sm:p-12"
      >
        <div className="flex items-center gap-4 mb-12">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-xl">
            <Sparkles className="text-white w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Post a New Job</h1>
            <p className="text-slate-400">Find the best talent based on skills.</p>
          </div>
        </div>

        <form onSubmit={handlePost} className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-300 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-blue-400" />
                Job Title *
              </label>
              <Input
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Junior Web Developer"
                className="glass border-white/10 text-white h-12 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-300 flex items-center gap-2">
                <Tag className="w-4 h-4 text-purple-400" />
                Company Name *
              </label>
              <Input
                value={formData.companyName}
                onChange={e => setFormData({ ...formData, companyName: e.target.value })}
                placeholder="e.g. TechFlow Inc."
                className="glass border-white/10 text-white h-12 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-300">Company Logo</label>
              <div className="flex gap-4 items-center">
                <div className="w-12 h-12 rounded-xl glass border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                  {formData.companyLogo ? (
                    <img src={formData.companyLogo} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    <Tag className="text-slate-500 w-5 h-5" />
                  )}
                </div>
                <div className="flex-1 space-y-1">
                  <Button 
                    type="button"
                    onClick={generateLogo}
                    disabled={isGeneratingLogo || !formData.companyName}
                    className="w-full h-8 bg-blue-600/10 border-blue-500/20 hover:bg-blue-600/20 text-blue-400 text-[10px] gap-2 rounded-lg"
                  >
                    {isGeneratingLogo ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    Magic Logo
                  </Button>
                  <Input
                    value={formData.companyLogo}
                    onChange={e => setFormData({ ...formData, companyLogo: e.target.value })}
                    placeholder="or URL"
                    className="glass border-white/10 text-white h-8 rounded-lg text-[10px]"
                  />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-300 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-pink-400" />
                Location
              </label>
              <Input
                value={formData.location}
                onChange={e => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g. Remote"
                className="glass border-white/10 text-white h-12 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-300 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-green-400" />
                Salary
              </label>
              <Input
                value={formData.salary}
                onChange={e => setFormData({ ...formData, salary: e.target.value })}
                placeholder="e.g. $40k - $60k"
                className="glass border-white/10 text-white h-12 rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-300">Category *</label>
            <div className="flex flex-wrap gap-2">
              {['Restaurant', 'Company', 'Freelance', 'Other'].map(cat => (
                <Button
                  key={cat}
                  type="button"
                  variant={formData.category === cat ? 'default' : 'outline'}
                  onClick={() => setFormData({ ...formData, category: cat as JobCategory })}
                  className={`rounded-xl h-12 px-6 ${
                    formData.category === cat 
                    ? 'bg-blue-600 hover:bg-blue-500 text-white' 
                    : 'glass hover:bg-white/10 text-slate-300 border-white/10'
                  }`}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-300 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-400" />
              Job Description *
            </label>
            <textarea
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              className="w-full glass border-white/10 rounded-2xl p-4 text-white min-h-[150px] focus:ring-blue-500 outline-none"
              placeholder="Describe the role and what you're looking for..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-300 flex items-center gap-2">
              <Plus className="w-4 h-4 text-purple-400" />
              Skills Required
            </label>
            <div className="flex flex-wrap gap-2 mb-4">
              {skills.map(skill => (
                <Badge key={skill} className="bg-white/5 text-slate-300 border-white/10 py-1.5 px-3 rounded-lg flex items-center gap-1">
                  {skill}
                  <X className="w-3 h-3 cursor-pointer hover:text-red-400" onClick={() => removeSkill(skill)} />
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newSkill}
                onChange={e => setNewSkill(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                placeholder="Add a skill (e.g. React, Cooking, Design)..."
                className="glass border-white/10 text-white h-12 rounded-xl"
              />
              <Button type="button" onClick={addSkill} size="icon" className="bg-blue-600 hover:bg-blue-500 shrink-0 h-12 w-12 rounded-xl">
                <Plus className="w-5 h-5" />
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 glass rounded-2xl border-white/10">
            <input
              type="checkbox"
              id="noDegree"
              checked={formData.noDegreeRequired}
              onChange={e => setFormData({ ...formData, noDegreeRequired: e.target.checked })}
              className="w-5 h-5 rounded border-white/10 bg-white/5 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="noDegree" className="text-sm font-medium text-slate-300 cursor-pointer">
              Highlight as "No Degree Required"
            </label>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white rounded-2xl h-14 text-lg font-bold shadow-xl shadow-blue-600/20"
          >
            {loading ? 'Posting...' : 'Post Job Opportunity'}
          </Button>
        </form>
      </motion.div>
    </div>
  );
};
