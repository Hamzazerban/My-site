import React from 'react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { ChevronRight, Sparkles, Users, Zap, Briefcase } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Hero: React.FC<{ onGetStarted: () => void }> = ({ onGetStarted }) => {
  return (
    <div className="relative pt-32 pb-20 px-4 overflow-hidden">
      <div className="max-w-7xl mx-auto text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border-white/10 text-blue-400 text-sm font-medium mb-8"
        >
          <Sparkles className="w-4 h-4" />
          <span>The future of hiring is skill-based</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight text-foreground mb-8 leading-[1.1]"
        >
          Your <span className="text-gradient">Skills</span> Matter <br />
          More Than Your <span className="italic font-serif">Degree</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-12"
        >
          SkillUp connects students and beginners with companies that value talent over credentials. 
          Find your first job, internship, or freelance gig today.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Button
            size="lg"
            onClick={onGetStarted}
            className="bg-blue-600 hover:bg-blue-500 text-white rounded-2xl px-8 py-7 text-lg shadow-xl shadow-blue-600/20 group h-auto"
          >
            Get Started
            <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
          <Link to="/jobs">
            <Button
              size="lg"
              variant="outline"
              className="glass hover:bg-white/10 dark:hover:bg-white/10 text-foreground border-white/10 rounded-2xl px-8 py-7 text-lg h-auto"
            >
              Browse Jobs
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto"
        >
          {[
            { label: 'Active Jobs', value: '2,500+', icon: Zap },
            { label: 'Students', value: '10k+', icon: Users },
            { label: 'Companies', value: '500+', icon: Briefcase },
            { label: 'Success Rate', value: '94%', icon: Sparkles },
          ].map((stat, i) => (
            <div key={i} className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-xl glass flex items-center justify-center mb-3 text-blue-400">
                <stat.icon className="w-6 h-6" />
              </div>
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};
