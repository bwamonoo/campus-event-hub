// src/services/eventService.ts
import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  setDoc, // Add this import
  query, 
  where,
  orderBy,
  arrayUnion,
  arrayRemove,
  serverTimestamp 
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { Event, EventCategory, Department } from '../types/event';

export const eventService = {
  // Get all active events
async getEvents(userId?: string): Promise<Event[]> {
  try {
    const eventsCollection = collection(db, 'events');
    const q = query(eventsCollection, orderBy('date', 'asc'));
    const eventSnapshot = await getDocs(q);
    
    // Get user reminders if userId is provided
    let userReminders: string[] = [];
    if (userId) {
      userReminders = await this.getUserReminders(userId);
    }
    
    const events = eventSnapshot.docs
      .map(doc => {
        const data = doc.data();
        if (data.isActive === false) return null;
        
        // Check if user has RSVP'd to this event
        const isRSVPed = userId ? (data.rsvpedUsers || []).includes(userId) : false;
        
        // Check if user has set reminder for this event
        const hasReminder = userId ? userReminders.includes(doc.id) : false;
        
        return {
          id: doc.id,
          title: data.title || '',
          date: data.date || '',
          time: data.time || '',
          location: data.location || '',
          category: data.category as EventCategory || 'academic',
          department: data.department as Department || 'all',
          description: data.description || '',
          fullDescription: data.fullDescription || '',
          organizer: data.organizer || '',
          tags: data.tags || [],
          duration: data.duration,
          contactEmail: data.contactEmail,
          website: data.website,
          maxAttendees: data.maxAttendees,
          attendeeCount: data.attendeeCount || 0,
          isRSVPed: isRSVPed,
          hasReminder: hasReminder, // This will now be properly set
          rsvpedUsers: data.rsvpedUsers || [],
          requiresRegistration: data.requiresRegistration !== false // Default to true
        } as Event;
      })
      .filter(event => event !== null) as Event[];
    
    // Sort events: upcoming first, then past events
    const now = new Date();
    const upcomingEvents = events.filter(event => {
      const eventDate = new Date(`${event.date}T${event.time}`);
      return eventDate >= now;
    }).sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return dateA.getTime() - dateB.getTime();
    });
    
    const pastEvents = events.filter(event => {
      const eventDate = new Date(`${event.date}T${event.time}`);
      return eventDate < now;
    }).sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return dateB.getTime() - dateA.getTime();
    });
    
    return [...upcomingEvents, ...pastEvents];
  } catch (error) {
    console.error('Error fetching events from Firebase:', error);
    return [];
  }
},

  // Get events that user has RSVP'd to
async getUserRSVPEvents(userId: string): Promise<Event[]> {
  try {
    const events = await this.getEvents(userId);
    return events.filter(event => event.isRSVPed);
  } catch (error) {
    console.error('Error fetching user RSVP events:', error);
    return [];
  }
},

// src/services/eventService.ts - Update toggleRSVP and toggleReminder

async toggleRSVP(eventId: string, userId: string): Promise<void> {
  try {
    const eventRef = doc(db, 'events', eventId);
    const eventDoc = await getDoc(eventRef);
    
    if (!eventDoc.exists()) {
      console.warn(`Event ${eventId} not found`);
      return;
    }

    const eventData = eventDoc.data();
    
    // Check if event is in the past
    const eventDateTime = new Date(`${eventData.date}T${eventData.time}`);
    if (eventDateTime < new Date()) {
      throw new Error('Cannot RSVP for past events');
    }

    const currentRSVPUsers = eventData.rsvpedUsers || [];
    const isCurrentlyRSVPed = currentRSVPUsers.includes(userId);
    
    if (isCurrentlyRSVPed) {
      // Remove RSVP
      await updateDoc(eventRef, {
        rsvpedUsers: arrayRemove(userId),
        attendeeCount: Math.max(0, (eventData.attendeeCount || 0) - 1),
        updatedAt: serverTimestamp()
      });
      console.log(`RSVP removed for user ${userId} from event ${eventId}`);
    } else {
      // Add RSVP
      await updateDoc(eventRef, {
        rsvpedUsers: arrayUnion(userId),
        attendeeCount: (eventData.attendeeCount || 0) + 1,
        updatedAt: serverTimestamp()
      });
      console.log(`RSVP added for user ${userId} to event ${eventId}`);
    }
  } catch (error: any) {
    console.error('Error toggling RSVP:', error);
    if (error.message === 'Cannot RSVP for past events') {
      throw new Error('This event has already ended. Registration is no longer available.');
    }
    throw error;
  }
},

async toggleReminder(eventId: string, userId: string): Promise<void> {
  try {
    const eventRef = doc(db, 'events', eventId);
    const eventDoc = await getDoc(eventRef);
    
    if (!eventDoc.exists()) {
      console.warn(`Event ${eventId} not found`);
      return;
    }

    const eventData = eventDoc.data();
    
    // Check if event is in the past
    const eventDateTime = new Date(`${eventData.date}T${eventData.time}`);
    if (eventDateTime < new Date()) {
      throw new Error('Cannot set reminders for past events');
    }

    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      const currentReminders = userData.reminders || [];
      const isCurrentlyReminded = currentReminders.includes(eventId);
      
      if (isCurrentlyReminded) {
        await updateDoc(userRef, {
          reminders: arrayRemove(eventId),
          updatedAt: serverTimestamp()
        });
      } else {
        await updateDoc(userRef, {
          reminders: arrayUnion(eventId),
          updatedAt: serverTimestamp()
        });
      }
    } else {
      // User document doesn't exist - create it with setDoc
      await setDoc(userRef, {
        uid: userId,
        email: auth.currentUser?.email || '',
        displayName: auth.currentUser?.displayName || auth.currentUser?.email?.split('@')[0] || 'User',
        role: 'student',
        reminders: [eventId],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  } catch (error: any) {
    console.error('Error toggling reminder:', error);
    if (error.message === 'Cannot set reminders for past events') {
      throw new Error('This event has already ended. Cannot set reminders for past events.');
    }
    if (error.code === 'permission-denied') {
      console.warn('Firestore permissions error. Please check your security rules.');
    }
    throw error;
  }
},


async createEvent(eventData: Omit<Event, 'id' | 'isRSVPed' | 'hasReminder'>, userId: string): Promise<string> {
  try {
    const eventsCollection = collection(db, 'events');
    
    // Create a clean event object without undefined values
    const cleanEventData: any = {
      title: eventData.title,
      date: eventData.date,
      time: eventData.time,
      location: eventData.location,
      category: eventData.category,
      department: eventData.department,
      description: eventData.description,
      fullDescription: eventData.fullDescription || eventData.description, // Fallback to short description
      organizer: eventData.organizer,
      tags: eventData.tags || [],
      attendeeCount: 0,
      rsvpedUsers: [],
      organizerId: userId,
      isActive: true,
      requiresRegistration: eventData.requiresRegistration !== false, // Default to true
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    // Only add optional fields if they have values
    if (eventData.duration) cleanEventData.duration = eventData.duration;
    if (eventData.contactEmail) cleanEventData.contactEmail = eventData.contactEmail;
    if (eventData.website) cleanEventData.website = eventData.website;
    if (eventData.maxAttendees) cleanEventData.maxAttendees = eventData.maxAttendees;

    const docRef = await addDoc(eventsCollection, cleanEventData);
    console.log('Event created with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating event:', error);
    throw error;
  }
},

  // Get user reminders
  async getUserReminders(userId: string): Promise<string[]> {
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        return userData.reminders || [];
      }
      return [];
    } catch (error) {
      console.error('Error fetching user reminders:', error);
      return [];
    }
  },

  // Check if user has reminder for event
  async checkUserReminder(eventId: string, userId: string): Promise<boolean> {
    try {
      const reminders = await this.getUserReminders(userId);
      return reminders.includes(eventId);
    } catch (error) {
      console.error('Error checking user reminder:', error);
      return false;
    }
  },

  // Get event by ID
  async getEventById(eventId: string): Promise<Event | null> {
    try {
      const eventRef = doc(db, 'events', eventId);
      const eventDoc = await getDoc(eventRef);
      
      if (eventDoc.exists()) {
        const data = eventDoc.data();
        return {
          id: eventDoc.id,
          title: data.title || '',
          date: data.date || '',
          time: data.time || '',
          location: data.location || '',
          category: data.category as EventCategory || 'academic',
          department: data.department as Department || 'all',
          description: data.description || '',
          fullDescription: data.fullDescription || '',
          organizer: data.organizer || '',
          tags: data.tags || [],
          duration: data.duration,
          contactEmail: data.contactEmail,
          website: data.website,
          maxAttendees: data.maxAttendees,
          attendeeCount: data.attendeeCount || 0,
          isRSVPed: false,
          hasReminder: false,
          rsvpedUsers: data.rsvpedUsers || []
        } as Event;
      }
      return null;
    } catch (error) {
      console.error('Error fetching event by ID:', error);
      return null;
    }
  }
};