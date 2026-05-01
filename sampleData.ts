import { db, handleFirestoreError, OperationType } from './firebase';
import { collection, addDoc, serverTimestamp, getDocs, query, limit, doc, getDoc, setDoc, where } from 'firebase/firestore';

const SAMPLE_USERS = [
  {
    uid: 'demo-student-1',
    email: 'alex.smith@example.com',
    displayName: 'Alex Smith',
    role: 'student',
    bio: 'Passionate about technology and design. Looking for my first role in web development.',
    skills: ['HTML', 'CSS', 'JavaScript', 'React', 'UI Design'],
    location: 'London, UK',
    age: 21,
    photoURL: 'https://i.pravatar.cc/150?u=alex',
  },
  {
    uid: 'demo-student-2',
    email: 'sarah.jones@example.com',
    displayName: 'Sarah Jones',
    role: 'student',
    bio: 'Hospitality student with 2 years of part-time experience in cafes. Great with people!',
    skills: ['Customer Service', 'Teamwork', 'Communication', 'Barista'],
    location: 'Manchester, UK',
    age: 20,
    photoURL: 'https://i.pravatar.cc/150?u=sarah',
  },
  {
    uid: 'demo-employer-1',
    email: 'hiring@techstart.com',
    displayName: 'TechStart Solutions',
    role: 'employer',
    bio: 'A fast-growing startup focused on building innovative solutions for small businesses.',
    location: 'Remote',
    photoURL: 'https://picsum.photos/seed/techstart/200',
  }
];

const SAMPLE_JOBS = [
  {
    title: 'Junior Pizza Chef',
    companyName: 'Mamma Mia Pizzeria',
    location: 'London, UK',
    category: 'Restaurant',
    description: 'Looking for a passionate individual to learn the art of pizza making. No experience required, we will train you!',
    skillsRequired: ['Cooking', 'Teamwork', 'Punctuality'],
    salary: '£12/hour',
    noDegreeRequired: true,
    authorUid: 'system',
    companyLogo: 'https://picsum.photos/seed/pizza/200',
  },
  {
    title: 'Social Media Assistant',
    companyName: 'Creative Pulse',
    location: 'Remote',
    category: 'Freelance',
    description: 'Help us manage social media accounts for our clients. Must be familiar with Instagram, TikTok, and Canva.',
    skillsRequired: ['Social Media', 'Canva', 'Content Creation'],
    salary: '$20/hour',
    noDegreeRequired: true,
    authorUid: 'system',
    companyLogo: 'https://picsum.photos/seed/social/200',
  },
  {
    title: 'Customer Support Representative',
    companyName: 'FastTrack Logistics',
    location: 'Manchester, UK',
    category: 'Company',
    description: 'Join our growing team to help customers with their orders. Great communication skills are a must.',
    skillsRequired: ['Communication', 'Problem Solving', 'Typing'],
    salary: '£24,000/year',
    noDegreeRequired: true,
    authorUid: 'system',
    companyLogo: 'https://picsum.photos/seed/support/200',
  },
  {
    title: 'Barista & Cafe Assistant',
    companyName: 'The Daily Grind',
    location: 'Bristol, UK',
    category: 'Restaurant',
    description: 'Love coffee? Join our friendly team. We provide full barista training.',
    skillsRequired: ['Customer Service', 'Multi-tasking'],
    salary: '£11.50/hour',
    noDegreeRequired: true,
    authorUid: 'system',
    companyLogo: 'https://picsum.photos/seed/coffee/200',
  },
  {
    title: 'Entry-Level Web Developer',
    companyName: 'TechStart Solutions',
    location: 'Remote',
    category: 'Company',
    description: 'Looking for someone who knows basic HTML, CSS, and JavaScript. We will help you grow into a full-stack developer.',
    skillsRequired: ['HTML', 'CSS', 'JavaScript'],
    salary: '$45,000/year',
    noDegreeRequired: true,
    authorUid: 'system',
    companyLogo: 'https://picsum.photos/seed/code/200',
  },
  {
    title: 'Graphic Design Intern',
    companyName: 'Visionary Arts',
    location: 'London, UK',
    category: 'Freelance',
    description: 'Passionate about design? Help us create stunning visuals for our clients. Portfolio required.',
    skillsRequired: ['Photoshop', 'Illustrator', 'Creativity'],
    salary: '£15/hour',
    noDegreeRequired: true,
    authorUid: 'system',
    companyLogo: 'https://picsum.photos/seed/design/200',
  },
  {
    title: 'Delivery Rider',
    companyName: 'SwiftDrop',
    location: 'Birmingham, UK',
    category: 'Other',
    description: 'Earn on your own schedule. All you need is a bike and a smartphone.',
    skillsRequired: ['Navigation', 'Time Management'],
    salary: '£14/hour',
    noDegreeRequired: true,
    authorUid: 'system',
    companyLogo: 'https://picsum.photos/seed/bike/200',
  },
  {
    title: 'Office Assistant',
    companyName: 'Global Corp',
    location: 'London, UK',
    category: 'Company',
    description: 'Help with daily office tasks, filing, and basic data entry. Perfect for students looking for office experience.',
    skillsRequired: ['Organization', 'MS Office', 'Communication'],
    salary: '£13/hour',
    noDegreeRequired: true,
    authorUid: 'system',
    companyLogo: 'https://picsum.photos/seed/office/200',
  },
  {
    title: 'Marketing Intern',
    companyName: 'Growth Hackers',
    location: 'Remote',
    category: 'Company',
    description: 'Learn the ropes of digital marketing. Assist with SEO, content, and campaign tracking.',
    skillsRequired: ['Writing', 'Analytical Thinking', 'Social Media'],
    salary: '$15/hour',
    noDegreeRequired: true,
    authorUid: 'system',
    companyLogo: 'https://picsum.photos/seed/marketing/200',
  },
  {
    title: 'Kitchen Helper',
    companyName: 'The Burger Joint',
    location: 'Leeds, UK',
    category: 'Restaurant',
    description: 'Assist our chefs with prep work and maintaining a clean kitchen environment.',
    skillsRequired: ['Hardworking', 'Teamwork'],
    salary: '£11/hour',
    noDegreeRequired: true,
    authorUid: 'system',
    companyLogo: 'https://picsum.photos/seed/burger/200',
  }
];

export const seedData = async (userId?: string) => {
  try {
    // Seed Users
    for (const user of SAMPLE_USERS) {
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) {
        await setDoc(userRef, user);
      }
    }

    // Seed Jobs
    const jobsQ = query(collection(db, 'jobs'), limit(1));
    const jobsSnapshot = await getDocs(jobsQ);
    
    if (jobsSnapshot.empty) {
      console.log('Seeding sample jobs...');
      for (const job of SAMPLE_JOBS) {
        await addDoc(collection(db, 'jobs'), {
          ...job,
          createdAt: serverTimestamp(),
        });
      }
    }

    // Seed User-specific demo data
    if (userId) {
      const notificationsQ = query(collection(db, 'notifications'), where('userId', '==', userId), limit(1));
      const notificationsSnapshot = await getDocs(notificationsQ);

      if (notificationsSnapshot.empty) {
        console.log('Seeding demo notifications for user...');
        const demoNotifications = [
          {
            userId,
            title: 'Welcome to SkillUp! 🚀',
            message: 'Start exploring jobs that match your skills. No degree? No problem!',
            type: 'system',
            read: false,
            createdAt: serverTimestamp(),
          },
          {
            userId,
            title: 'New Match Found',
            message: 'A new "Social Media Assistant" role matches your skills.',
            type: 'match',
            read: false,
            createdAt: serverTimestamp(),
          },
          {
            userId,
            title: 'Application Viewed',
            message: 'TechStart Solutions just viewed your application for "Junior Web Developer".',
            type: 'application',
            read: false,
            createdAt: serverTimestamp(),
          }
        ];

        for (const n of demoNotifications) {
          await addDoc(collection(db, 'notifications'), n);
        }

        // Seed a demo conversation
        const convRef = await addDoc(collection(db, 'conversations'), {
          participantIds: [userId, 'demo-employer-1'],
          lastMessage: 'Hi! We loved your profile. Are you available for a quick chat?',
          lastMessageAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await addDoc(collection(db, 'messages'), {
          conversationId: convRef.id,
          senderId: 'demo-employer-1',
          participantIds: [userId, 'demo-employer-1'],
          text: 'Hi! We loved your profile. Are you available for a quick chat?',
          createdAt: serverTimestamp(),
        });
      }
    }
  } catch (error: any) {
    if (error.code === 'permission-denied') {
      console.warn('Skipping seed: Missing permissions.');
      return;
    }
    console.error('Seed error:', error);
  }
};
