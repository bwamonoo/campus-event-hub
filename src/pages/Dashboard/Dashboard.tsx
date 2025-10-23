// src/pages/Dashboard/Dashboard.tsx
import React, { useState, useEffect } from 'react';
import { Event, FilterState } from '../../types/event';
import { eventService } from '../../services/eventService';
import EventCard from '../../components/EventCard/EventCard';
import Filters from '../../components/Filters/Filters';
import { useAuth } from '../../contexts/AuthContext'; // Add this import

interface DashboardProps {
  onViewEventDetails: (event: Event) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onViewEventDetails }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    category: 'all',
    department: 'all',
    searchQuery: ''
  });
  const { userData } = useAuth(); // Get user data from auth context

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    filterEvents();
  }, [events, filters]);

const loadEvents = async () => {
  try {
    setLoading(true);
    const eventsData = await eventService.getEvents(userData?.uid);
    setEvents(eventsData);
  } catch (error) {
    console.error('Error loading events:', error);
  } finally {
    setLoading(false);
  }
};

  const filterEvents = () => {
    let filtered = events;

    if (filters.category !== 'all') {
      filtered = filtered.filter(event => event.category === filters.category);
    }

    if (filters.department !== 'all') {
      filtered = filtered.filter(event => 
        event.department === filters.department || event.department === 'all'
      );
    }

    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(event =>
        event.title.toLowerCase().includes(query) ||
        event.description.toLowerCase().includes(query) ||
        event.tags.some(tag => tag.toLowerCase().includes(query)) ||
        event.location.toLowerCase().includes(query) ||
        event.organizer.toLowerCase().includes(query)
      );
    }

    setFilteredEvents(filtered);
  };

// In src/pages/Dashboard/Dashboard.tsx, update the handlers:

// In src/pages/Dashboard/Dashboard.tsx - update handleRSVP
const handleRSVP = async (eventId: string) => {
  if (!userData) {
    console.log('No user logged in');
    return;
  }
  
  try {
    console.log(`Toggling RSVP for event ${eventId}, user ${userData.uid}`);
    await eventService.toggleRSVP(eventId, userData.uid);
    
    // Update local state immediately for better UX
    setEvents(prevEvents => 
      prevEvents.map(event => {
        if (event.id === eventId) {
          const wasRSVPed = event.rsvpedUsers?.includes(userData.uid) || false;
          const currentAttendeeCount = event.attendeeCount || 0;
          
          return {
            ...event,
            isRSVPed: !wasRSVPed,
            attendeeCount: wasRSVPed ? currentAttendeeCount - 1 : currentAttendeeCount + 1,
            rsvpedUsers: wasRSVPed 
              ? event.rsvpedUsers?.filter(uid => uid !== userData.uid) || []
              : [...(event.rsvpedUsers || []), userData.uid]
          };
        }
        return event;
      })
    );
    
    console.log('RSVP updated successfully');
  } catch (error) {
    console.error('Error in handleRSVP:', error);
    // Show error message to user
    alert('Failed to update RSVP. Please check console for details.');
  }
};

const handleReminder = async (eventId: string) => {
  if (!userData) return;
  
  try {
    await eventService.toggleReminder(eventId, userData.uid);
    
    // Update local state for immediate UI feedback
    setEvents(events.map(event => 
      event.id === eventId 
        ? { ...event, hasReminder: !event.hasReminder }
        : event
    ));
  } catch (error) {
    console.error('Error toggling reminder:', error);
  }
};

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="loading-pulse text-4xl mb-4">📅</div>
          <p className="text-gray-600">Loading events...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 bg-gray-50 min-h-screen">
      <Filters 
        filters={filters}
        onFiltersChange={setFilters}
        eventCount={filteredEvents.length}
      />

      {filteredEvents.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No events found</h3>
          <p className="text-gray-600">
            Try adjusting your filters or search criteria to find more events.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredEvents.map(event => (
            <EventCard
              key={event.id}
              event={event}
              onRSVP={handleRSVP}
              onReminder={handleReminder}
              onViewDetails={onViewEventDetails}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;