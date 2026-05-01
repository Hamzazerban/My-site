import React, { useEffect, useState } from 'react';
import { Hero } from '@/components/Hero';
import { JobCard } from '@/components/JobCard';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { Job } from '@/types';
import { motion } from 'motion/react';
import { ArrowRight, Utensils, Building2, Laptop, MoreHorizontal, Sparkles, MessageSquare, Briefcase } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

export const Home: React.FC<{ onAuthClick: () => void }> = ({ onAuthClick }) => {
  const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const q = query(collection(db, 'jobs'), orderBy('createdAt', 'desc'), limit(3));
        const querySnapshot = await getDocs(q);
        const jobs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Job));
        setFeaturedJobs(jobs);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'jobs');
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const categories = [
    { name: 'Restaurants', icon: Utensils, color: 'from-orange-400 to-red-500', count: 420 },
    { name: 'Companies', icon: Building2, color: 'from-blue-400 to-indigo-500', count: 850 },
    { name: 'Freelance', icon: Laptop, color: 'from-purple-400 to-pink-500', count: 310 },
    { name: 'Other', icon: MoreHorizontal, color: 'from-emerald-400 to-teal-500', count: 150 },
  ];

  return (
    <div className="min-h-screen">
      <Hero onGetStarted={onAuthClick} />

      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="flex flex-col md:flex-row items-center gap-16 mb-20">
          <div className="flex-1">
            <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
              Why <span className="text-blue-400 italic serif">SkillUp</span> is different.
            </h2>
            <div className="space-y-6">
              {[
                { title: 'Skills Over Degrees', desc: 'We believe your ability to deliver matters more than a piece of paper.', icon: Sparkles },
                { title: 'Direct to Employer', desc: 'Chat directly with people hiring. No more black-hole applications.', icon: MessageSquare },
                { title: 'Built for Beginners', desc: 'Every job listed is friendly for students and first-timers.', icon: Briefcase },
              ].map((item, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground">{item.title}</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex-1 relative">
            <div className="absolute inset-0 bg-blue-500/20 blur-[100px] rounded-full animate-pulse" />
            <div className="relative glass-dark p-1 rounded-[2.5rem] border-white/10 shadow-2xl overflow-hidden group">
              <img 
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=1200" 
                alt="Community" 
                className="w-full h-96 object-cover rounded-[2rem] grayscale group-hover:grayscale-0 transition-all duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-8 left-8 right-8 glass p-6 rounded-2xl border-white/20">
                <p className="text-white font-medium italic">"Found my first freelance gig within 3 days. No degree, just showing my React skills!"</p>
                <p className="text-blue-400 text-sm mt-2 font-bold">— Alex, Self-taught Dev</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Explore Categories</h2>
            <p className="text-muted-foreground">Find the perfect role that matches your current skills.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.02 }}
              className="glass-dark p-8 rounded-3xl border-white/10 group cursor-pointer"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center mb-6 shadow-lg shadow-black/20`}>
                <cat.icon className="text-white w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">{cat.name}</h3>
              <p className="text-muted-foreground text-sm mb-4">{cat.count} open positions</p>
              <div className="flex items-center text-blue-400 text-sm font-semibold group-hover:gap-2 transition-all">
                Browse Jobs <ArrowRight className="w-4 h-4 ml-1" />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-20 bg-white/5 dark:bg-white/5 rounded-[3rem] border border-white/10 mb-20">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Featured Opportunities</h2>
            <p className="text-muted-foreground">Hand-picked jobs for beginners and students.</p>
          </div>
          <Link to="/jobs">
            <Button variant="ghost" className="text-blue-400 hover:text-blue-300 hover:bg-white/5">
              View All Jobs <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-80 glass-dark rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : featuredJobs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredJobs.map(job => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 glass-dark rounded-3xl border-white/10">
            <p className="text-slate-400">No jobs found. Be the first to post one!</p>
          </div>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 py-20 mb-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Top Talent This Week</h2>
          <p className="text-muted-foreground">Meet some of our most active students building their careers.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { name: 'Alex Smith', role: 'Web Developer', skills: ['React', 'UI Design'], img: 'https://i.pravatar.cc/150?u=alex' },
            { name: 'Sarah Jones', role: 'Barista', skills: ['Customer Service', 'Teamwork'], img: 'https://i.pravatar.cc/150?u=sarah' },
            { name: 'Marcus Chen', role: 'Graphic Designer', skills: ['Photoshop', 'Branding'], img: 'https://i.pravatar.cc/150?u=marcus' },
            { name: 'Elena Rodriguez', role: 'Marketing Intern', skills: ['Social Media', 'Writing'], img: 'https://i.pravatar.cc/150?u=elena' },
          ].map((student, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-dark p-6 rounded-3xl border-white/10 text-center group"
            >
              <Avatar className="w-20 h-20 mx-auto mb-4 border-2 border-blue-500/50 group-hover:scale-110 transition-transform">
                <AvatarImage src={student.img} />
                <AvatarFallback>{student.name[0]}</AvatarFallback>
              </Avatar>
              <h3 className="text-lg font-bold text-foreground mb-1">{student.name}</h3>
              <p className="text-blue-400 text-sm mb-4">{student.role}</p>
              <div className="flex flex-wrap justify-center gap-2">
                {student.skills.map(skill => (
                  <Badge key={skill} variant="outline" className="text-[10px] bg-white/5 border-white/10 text-muted-foreground">
                    {skill}
                  </Badge>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
};
