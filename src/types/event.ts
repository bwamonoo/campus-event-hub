// src/types/event.ts

export type EventCategory = 'academic' | 'social' | 'cultural' | 'career' | 'research' | 'sports';
export type Department = 'computer-science' | 'engineering' | 'business' | 'arts' | 'sciences' | 'all';

// src/types/event.ts - Update the Event interface
export interface Event {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  category: EventCategory;
  department: Department;
  description: string;
  fullDescription: string;
  isRSVPed: boolean;
  hasReminder: boolean;
  attendeeCount: number;
  maxAttendees?: number;
  organizer: string;
  tags: string[];
  duration?: string;
  contactEmail?: string;
  website?: string;
  // New field to control registration requirement
  requiresRegistration?: boolean;
  // Firebase fields
  rsvpedUsers?: string[];
  organizerId?: string;
  isActive?: boolean;
  createdAt?: any;
  updatedAt?: any;
}
export interface FilterState {
  category: EventCategory | 'all';
  department: Department | 'all';
  searchQuery: string;
  dateRange?: {
    start: string;
    end: string;
  };
}