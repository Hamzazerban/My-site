import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Background } from './components/Background';
import { Home } from './pages/Home';
import { Jobs } from './pages/Jobs';
import { Profile } from './pages/Profile';
import { PostJob } from './pages/PostJob';
import { Messages } from './pages/Messages';
import { Notifications } from './pages/Notifications';
import { AuthModal } from './components/AuthModal';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from '@/components/ThemeProvider';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from './lib/firebase';
import { seedData } from './lib/sampleData';
import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocation } from 'react-router-dom';

const PageTransition = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

export default function App() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [user] = useAuthState(auth);

  useEffect(() => {
    seedData(user?.uid);
  }, [user]);

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <Router>
        <AppContent isAuthModalOpen={isAuthModalOpen} setIsAuthModalOpen={setIsAuthModalOpen} user={user} />
      </Router>
    </ThemeProvider>
  );
}

function AppContent({ isAuthModalOpen, setIsAuthModalOpen, user }: any) {
  return (
    <div className="relative min-h-screen bg-background text-foreground selection:bg-blue-500/30">
      <Background />
      <Navbar onAuthClick={() => setIsAuthModalOpen(true)} />
      
      <main className="relative z-10">
        <Routes>
          <Route path="/" element={<PageTransition><Home onAuthClick={() => setIsAuthModalOpen(true)} /></PageTransition>} />
          <Route path="/jobs" element={<PageTransition><Jobs /></PageTransition>} />
          <Route path="/profile" element={<PageTransition><Profile /></PageTransition>} />
          <Route path="/post-job" element={<PageTransition><PostJob /></PageTransition>} />
          <Route path="/messages" element={<PageTransition><Messages /></PageTransition>} />
          <Route path="/notifications" element={<PageTransition><Notifications /></PageTransition>} />
        </Routes>
      </main>

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
      />
      <Toaster position="top-center" expand={false} richColors />
    </div>
  );
}
