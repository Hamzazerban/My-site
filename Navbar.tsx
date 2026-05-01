import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Briefcase, User, Home, Search, LogIn, LogOut, PlusCircle, Bell, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { auth, db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';
import { useState, useEffect } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export const Navbar: React.FC<{ onAuthClick: () => void }> = ({ onAuthClick }) => {
  const [user] = useAuthState(auth);
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'notifications'), where('userId', '==', user.uid), where('read', '==', false));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUnreadCount(snapshot.size);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'notifications');
    });
    return () => unsubscribe();
  }, [user]);

  const navItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Jobs', path: '/jobs', icon: Briefcase },
    ...(user ? [
      { name: 'Messages', path: '/messages', icon: MessageSquare },
      { name: 'Notifications', path: '/notifications', icon: Bell, badge: unreadCount },
    ] : []),
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-4 py-4">
      <div className="max-w-7xl mx-auto glass rounded-2xl px-6 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
            <Briefcase className="text-white w-6 h-6" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white hidden sm:block">
            Skill<span className="text-blue-400">Up</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-blue-400 relative ${
                location.pathname === item.path ? 'text-blue-400' : 'text-slate-300'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.name}
              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute -top-1 -right-2 w-4 h-4 bg-blue-600 text-[10px] flex items-center justify-center rounded-full text-white">
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="rounded-xl text-slate-300 hover:text-white hover:bg-white/10"
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          {user ? (
            <>
              <Link to="/post-job" className="hidden sm:block">
                <Button variant="ghost" className="text-slate-300 hover:text-white hover:bg-white/10 gap-2">
                  <PlusCircle className="w-4 h-4" />
                  Post Job
                </Button>
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                      <Avatar className="h-10 w-10 border-2 border-blue-500/50">
                        <AvatarImage src={user.photoURL || ''} alt={user.displayName || ''} />
                        <AvatarFallback className="bg-slate-800 text-white">
                          {user.displayName?.[0] || user.email?.[0] || 'U'}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  }
                />
                <DropdownMenuContent className="w-56 glass-dark border-white/10 text-white" align="end">
                  <DropdownMenuItem
                    render={
                      <Link to="/profile" className="cursor-pointer flex items-center gap-2">
                        <User className="w-4 h-4" />
                        Profile
                      </Link>
                    }
                  />
                  <DropdownMenuItem
                    className="text-red-400 focus:text-red-400 cursor-pointer flex items-center gap-2"
                    onClick={() => auth.signOut()}
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Button
              onClick={onAuthClick}
              className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl px-6 shadow-lg shadow-blue-600/20 transition-all hover:scale-105"
            >
              Sign In
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
};
