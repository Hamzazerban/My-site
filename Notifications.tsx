import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, query, where, orderBy, onSnapshot, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { Notification } from '@/types';
import { Bell, MessageSquare, Briefcase, Sparkles, X, Check, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

export const Notifications: React.FC = () => {
  const [user] = useAuthState(auth);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotifications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notification)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'notifications');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const markAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { read: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'notifications');
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'notifications', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'notifications');
    }
  };

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'application': return <Briefcase className="w-5 h-5 text-blue-400" />;
      case 'message': return <MessageSquare className="w-5 h-5 text-purple-400" />;
      case 'match': return <Sparkles className="w-5 h-5 text-yellow-400" />;
      default: return <Bell className="w-5 h-5 text-slate-400" />;
    }
  };

  return (
    <div className="pt-32 pb-20 px-4 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Notifications</h1>
          <p className="text-muted-foreground">Stay updated with your job search and messages.</p>
        </div>
        {notifications.length > 0 && (
          <Badge variant="secondary" className="bg-blue-500/10 text-blue-400 border-blue-500/20 px-4 py-1 rounded-full">
            {notifications.filter(n => !n.read).length} New
          </Badge>
        )}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 glass-dark rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : notifications.length > 0 ? (
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {notifications.map((n) => (
              <motion.div
                key={n.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className={`glass-dark p-6 rounded-2xl border-white/10 flex gap-4 group relative transition-all ${!n.read ? 'bg-blue-500/5 border-blue-500/20' : ''}`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${!n.read ? 'bg-blue-500/20' : 'bg-white/5'}`}>
                  {getIcon(n.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className={`font-bold truncate ${!n.read ? 'text-white' : 'text-slate-300'}`}>{n.title}</h3>
                    <span className="text-xs text-muted-foreground flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3" />
                      {n.createdAt?.seconds ? formatDistanceToNow(new Date(n.createdAt.seconds * 1000)) + ' ago' : 'Just now'}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-3">{n.message}</p>
                  <div className="flex items-center gap-3">
                    {!n.read && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => markAsRead(n.id)}
                        className="h-8 text-xs text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg px-3"
                      >
                        <Check className="w-3 h-3 mr-1" /> Mark as read
                      </Button>
                    )}
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => deleteNotification(n.id)}
                      className="h-8 text-xs text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg px-3"
                    >
                      <X className="w-3 h-3 mr-1" /> Clear
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="text-center py-20 glass-dark rounded-3xl border-white/10">
          <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-6">
            <Bell className="text-slate-500 w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">All caught up!</h3>
          <p className="text-muted-foreground">No new notifications at the moment.</p>
        </div>
      )}
    </div>
  );
};
