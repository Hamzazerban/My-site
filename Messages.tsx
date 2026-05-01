import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp, doc, getDoc, updateDoc } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { Message, Conversation, UserProfile } from '@/types';
import { Send, User, Search, MoreVertical, Phone, Video, Smile, Paperclip, MessageSquare } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';

export const Messages: React.FC = () => {
  const [user] = useAuthState(auth);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [otherUser, setOtherUser] = useState<UserProfile | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'conversations'),
      where('participantIds', 'array-contains', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setConversations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Conversation)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'conversations');
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!selectedConv || !user) return;

    const q = query(
      collection(db, 'messages'),
      where('conversationId', '==', selectedConv.id),
      where('participantIds', 'array-contains', user.uid),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'messages');
    });

    // Fetch other user profile
    const otherId = selectedConv.participantIds.find(id => id !== user.uid);
    if (otherId) {
      getDoc(doc(db, 'users', otherId)).then(snap => {
        if (snap.exists()) setOtherUser(snap.data() as UserProfile);
      });
    }

    return () => unsubscribe();
  }, [selectedConv, user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConv || !user) return;

    const text = newMessage;
    setNewMessage('');

    try {
      await addDoc(collection(db, 'messages'), {
        conversationId: selectedConv.id,
        senderId: user.uid,
        participantIds: selectedConv.participantIds,
        text,
        createdAt: serverTimestamp(),
      });

      // Update conversation last message
      const { id, ...convData } = selectedConv;
      await updateDoc(doc(db, 'conversations', id), {
        lastMessage: text,
        lastMessageAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'messages');
    }
  };

  return (
    <div className="pt-32 pb-20 px-4 max-w-7xl mx-auto h-[calc(100vh-100px)]">
      <div className="glass-dark rounded-[3rem] border-white/10 h-full flex overflow-hidden">
        {/* Sidebar */}
        <div className="w-full md:w-80 border-r border-white/10 flex flex-col">
          <div className="p-6 border-b border-white/10">
            <h2 className="text-2xl font-bold text-foreground mb-4">Messages</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search chats..." 
                className="glass border-white/10 pl-10 h-10 rounded-xl text-sm"
              />
            </div>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2">
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConv(conv)}
                  className={`w-full p-4 rounded-2xl flex gap-3 transition-all hover:bg-white/5 text-left ${selectedConv?.id === conv.id ? 'bg-white/10' : ''}`}
                >
                  <Avatar className="w-12 h-12 border border-white/10">
                    <AvatarFallback className="bg-blue-500/20 text-blue-400">
                      <User className="w-6 h-6" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-bold text-foreground truncate">Chat with Employer</span>
                      <span className="text-[10px] text-muted-foreground shrink-0">
                        {conv.updatedAt?.seconds ? formatDistanceToNow(new Date(conv.updatedAt.seconds * 1000)) : ''}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{conv.lastMessage || 'Start a conversation'}</p>
                  </div>
                </button>
              ))}
              {conversations.length === 0 && (
                <div className="text-center py-10">
                  <p className="text-sm text-muted-foreground">No conversations yet.</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Chat Area */}
        <div className="hidden md:flex flex-1 flex-col">
          {selectedConv ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10 border border-white/10">
                    <AvatarImage src={otherUser?.photoURL} />
                    <AvatarFallback className="bg-blue-500/20 text-blue-400">
                      <User className="w-5 h-5" />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-bold text-foreground leading-none mb-1">{otherUser?.displayName || 'Employer'}</h3>
                    <span className="text-[10px] text-green-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-400" /> Online
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white hover:bg-white/10">
                    <Phone className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white hover:bg-white/10">
                    <Video className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white hover:bg-white/10">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Messages List */}
              <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-6 space-y-4 scroll-smooth"
              >
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.senderId === user?.uid ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[70%] rounded-2xl p-4 ${
                      msg.senderId === user?.uid 
                      ? 'bg-blue-600 text-white rounded-tr-none shadow-lg shadow-blue-600/20' 
                      : 'glass-dark text-foreground rounded-tl-none border-white/10'
                    }`}>
                      <p className="text-sm leading-relaxed">{msg.text}</p>
                      <span className={`text-[10px] mt-2 block ${msg.senderId === user?.uid ? 'text-blue-100' : 'text-muted-foreground'}`}>
                        {msg.createdAt?.seconds ? formatDistanceToNow(new Date(msg.createdAt.seconds * 1000)) : 'Just now'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendMessage} className="p-6 border-t border-white/10 bg-white/5">
                <div className="flex gap-3">
                  <div className="flex gap-1">
                    <Button type="button" variant="ghost" size="icon" className="text-muted-foreground hover:text-white hover:bg-white/10">
                      <Paperclip className="w-4 h-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="text-muted-foreground hover:text-white hover:bg-white/10">
                      <Smile className="w-4 h-4" />
                    </Button>
                  </div>
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="glass border-white/10 h-12 rounded-xl text-sm"
                  />
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-500 h-12 w-12 rounded-xl shrink-0">
                    <Send className="w-5 h-5" />
                  </Button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
              <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                <MessageSquare className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-2">Select a conversation</h3>
              <p className="text-muted-foreground max-w-xs">Choose a chat from the sidebar to start messaging with employers.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
