// src/utils/seedData.ts
import { collection, addDoc, serverTimestamp, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../services/firebase';

// Sample events data that matches your Event interface
const sampleEvents = [
  {
    title: 'Machine Learning Workshop',
    date: '2025-11-15',
    time: '14:00',
    location: 'Computer Science Building Room 101',
    category: 'academic',
    department: 'computer-science',
    description: 'Learn the fundamentals of machine learning and AI in this hands-on workshop.',
    fullDescription: 'In this comprehensive workshop, we will cover the basics of machine learning, including supervised and unsupervised learning, neural networks, and practical applications. No prior experience required! Bring your laptop and get ready to code.',
    organizer: 'Computer Science Department',
    organizerId: 'system',
    tags: ['machine learning', 'python', 'workshop', 'AI'],
    contactEmail: 'cs-department@university.edu',
    website: 'https://cs.university.edu/events/ml-workshop',
    maxAttendees: 50,
    attendeeCount: 23,
    rsvpedUsers: [],
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  },
  {
    title: 'Basketball Tournament Finals',
    date: '2025-11-10',
    time: '18:00',
    location: 'University Sports Complex',
    category: 'sports',
    department: 'all',
    description: 'Watch the finals of the inter-department basketball championship!',
    fullDescription: 'Come support your favorite teams in the grand finals of the annual basketball tournament. Food and drinks will be available. Free entry for all students and staff.',
    organizer: 'Athletics Department',
    organizerId: 'system',
    tags: ['basketball', 'sports', 'tournament', 'finals'],
    duration: '2 hours',
    contactEmail: 'sports@university.edu',
    maxAttendees: 200,
    attendeeCount: 150,
    rsvpedUsers: [],
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  },
  {
    title: 'Career Fair 2025',
    date: '2025-02-20',
    time: '10:00',
    location: 'Student Union Building',
    category: 'career',
    department: 'all',
    description: 'Connect with top employers and explore internship opportunities.',
    fullDescription: 'Annual career fair featuring over 50 companies from various industries. Perfect opportunity for students to network, learn about job opportunities, and submit resumes. Business casual attire recommended.',
    organizer: 'Career Services',
    organizerId: 'system',
    tags: ['career', 'jobs', 'internships', 'networking'],
    duration: '6 hours',
    contactEmail: 'career@university.edu',
    website: 'https://careers.university.edu/fair',
    maxAttendees: 500,
    attendeeCount: 320,
    rsvpedUsers: [],
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  },
  {
    title: 'Art Exhibition Opening',
    date: '2025-11-08',
    time: '17:00',
    location: 'Campus Art Gallery',
    category: 'cultural',
    department: 'arts',
    description: 'Opening night of the annual student art exhibition.',
    fullDescription: 'Experience the creativity of our talented students at the opening night of our annual art exhibition. Featuring paintings, sculptures, digital art, and installations. Light refreshments will be served.',
    organizer: 'Fine Arts Department',
    organizerId: 'system',
    tags: ['art', 'exhibition', 'culture', 'student work'],
    duration: '3 hours',
    contactEmail: 'art-gallery@university.edu',
    maxAttendees: 100,
    attendeeCount: 75,
    rsvpedUsers: [],
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  },
  {
    title: 'Research Symposium',
    date: '2025-02-25',
    time: '09:00',
    location: 'Science Center Auditorium',
    category: 'research',
    department: 'sciences',
    description: 'Showcase of undergraduate and graduate research projects.',
    fullDescription: 'Annual research symposium featuring presentations from students across all science departments. Topics include biology, chemistry, physics, and environmental science. Open to all students and faculty.',
    organizer: 'Science Department',
    organizerId: 'system',
    tags: ['research', 'science', 'presentations', 'symposium'],
    duration: '8 hours',
    contactEmail: 'research@university.edu',
    website: 'https://sciences.university.edu/symposium',
    maxAttendees: 150,
    attendeeCount: 90,
    rsvpedUsers: [],
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  },
  {
    title: 'Startup Pitch Competition',
    date: '2025-11-18',
    time: '13:00',
    location: 'Business School Hall',
    category: 'career',
    department: 'business',
    description: 'Students pitch their startup ideas to a panel of investors.',
    fullDescription: 'Annual startup pitch competition where student entrepreneurs present their business ideas to a panel of venture capitalists and angel investors. Cash prizes totaling $10,000!',
    organizer: 'Entrepreneurship Club',
    organizerId: 'system',
    tags: ['startup', 'pitch', 'business', 'competition'],
    duration: '4 hours',
    contactEmail: 'entrepreneurship@university.edu',
    maxAttendees: 120,
    attendeeCount: 85,
    rsvpedUsers: [],
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  },
  {
    title: 'International Food Festival',
    date: '2025-10-12',
    time: '12:00',
    location: 'Main Quad',
    category: 'cultural',
    department: 'all',
    description: 'Taste foods from around the world at our annual festival.',
    fullDescription: 'Join us for a celebration of cultural diversity through food! Student organizations will be serving traditional dishes from their home countries. Live music and cultural performances throughout the day.',
    organizer: 'International Student Association',
    organizerId: 'system',
    tags: ['food', 'culture', 'international', 'festival'],
    duration: '5 hours',
    contactEmail: 'isa@university.edu',
    maxAttendees: 300,
    attendeeCount: 250,
    rsvpedUsers: [],
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  },
  {
    title: 'Python Programming Bootcamp',
    date: '2025-12-22',
    time: '10:00',
    location: 'Engineering Building Lab 304',
    category: 'academic',
    department: 'engineering',
    description: 'Intensive Python programming workshop for beginners.',
    fullDescription: 'Two-day bootcamp covering Python fundamentals, data structures, and basic algorithms. Perfect for students with no prior programming experience. Bring your laptop and we\'ll help you set up your development environment.',
    organizer: 'Engineering Department',
    organizerId: 'system',
    tags: ['python', 'programming', 'bootcamp', 'coding'],
    contactEmail: 'engineering@university.edu',
    website: 'https://engineering.university.edu/python-bootcamp',
    maxAttendees: 30,
    attendeeCount: 28,
    rsvpedUsers: [],
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  }
];

export const seedSampleEvents = async (clearExisting: boolean = false) => {
  try {
    console.log('Starting to seed sample events...');

    // Clear existing events if requested
    if (clearExisting) {
      console.log('Clearing existing events...');
      const eventsCollection = collection(db, 'events');
      const snapshot = await getDocs(eventsCollection);
      const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
      console.log(`Cleared ${snapshot.docs.length} existing events.`);
    }

    // Add sample events
    const addPromises = sampleEvents.map(async (event) => {
      const docRef = await addDoc(collection(db, 'events'), event);
      console.log(`Added event: ${event.title} with ID: ${docRef.id}`);
      return docRef;
    });

    await Promise.all(addPromises);
    console.log(`✅ Successfully seeded ${sampleEvents.length} sample events!`);
    
    return {
      success: true,
      message: `Successfully seeded ${sampleEvents.length} sample events!`,
      count: sampleEvents.length
    };
  } catch (error) {
    console.error('❌ Error seeding sample events:', error);
    return {
      success: false,
      message: `Error seeding events: ${error}`,
      count: 0
    };
  }
};

// Function to check if events already exist
export const checkExistingEvents = async (): Promise<number> => {
  try {
    const eventsCollection = collection(db, 'events');
    const snapshot = await getDocs(eventsCollection);
    console.log(`Found ${snapshot.docs.length} existing events in database.`);
    return snapshot.docs.length;
  } catch (error) {
    console.error('Error checking existing events:', error);
    return 0;
  }
};