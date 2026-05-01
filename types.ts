export type UserRole = 'student' | 'employer';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  role: UserRole;
  bio?: string;
  skills?: string[];
  location?: string;
  age?: number;
  experience?: Experience[];
}

export interface Experience {
  title: string;
  company: string;
  duration: string;
  description: string;
}

export type JobCategory = 'Restaurant' | 'Company' | 'Freelance' | 'Other';

export interface Job {
  id: string;
  title: string;
  description: string;
  companyName: string;
  companyLogo?: string;
  location: string;
  category: JobCategory;
  skillsRequired: string[];
  salary?: string;
  createdAt: any;
  authorUid: string;
  noDegreeRequired: boolean;
}

export type ApplicationStatus = 'pending' | 'accepted' | 'rejected';

export interface Application {
  id: string;
  jobId: string;
  studentUid: string;
  status: ApplicationStatus;
  createdAt: any;
}

export interface Reaction {
  id: string;
  jobId: string;
  userId: string;
  type: 'like' | 'love' | 'celebrate';
}

export interface Comment {
  id: string;
  jobId: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  text: string;
  createdAt: any;
}

export interface Review {
  id: string;
  employerUid: string;
  studentUid: string;
  rating: number;
  text: string;
  createdAt: any;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  participantIds: string[];
  text: string;
  createdAt: any;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  lastMessage?: string;
  lastMessageAt?: any;
  updatedAt: any;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'application' | 'message' | 'match' | 'system';
  read: boolean;
  createdAt: any;
  link?: string;
}
