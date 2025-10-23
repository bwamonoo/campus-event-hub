// src/pages/MyEvents/MyEvents.tsx
import React, { useState, useEffect } from 'react';
import { Event } from '../../types/event';
import { eventService } from '../../services/eventService';
import EventCard from '../../components/EventCard/EventCard';
import { useAuth } from '../../contexts/AuthContext';
import { Calendar, Users, Clock, ArrowRight } from 'lucide-react';

interface MyEventsProps {
  onViewEventDetails: (event: Event) => void;
  onRSVP: (eventId: string) => void;
  onReminder: (eventId: string) => void;
}

const MyEvents: React.FC<MyEventsProps> = ({ onViewEventDetails, onRSVP, onReminder }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');
  const { userData } = useAuth();

  useEffect(() => {
    loadUserEvents();
  }, [userData]);

  const loadUserEvents = async () => {
    if (!userData) return;
    
    try {
      setLoading(true);
      const userEvents = await eventService.getUserRSVPEvents(userData.uid);
      setEvents(userEvents);
    } catch (error) {
      console.error('Error loading user events:', error);
    } finally {
      setLoading(false);
    }
  };

const filterEventsByDate = (events: Event[]) => {
  const now = new Date();
  return events.filter(event => {
    const eventDateTime = new Date(`${event.date}T${event.time}`);
    return activeTab === 'upcoming' ? eventDateTime >= now : eventDateTime < now;
  });
};

  const handleRSVP = async (eventId: string) => {
    if (!userData) return;
    
    try {
      await eventService.toggleRSVP(eventId, userData.uid);
      // Reload events to reflect changes
      await loadUserEvents();
      onRSVP(eventId);
    } catch (error) {
      console.error('Error toggling RSVP:', error);
    }
  };

  const handleReminder = async (eventId: string) => {
    if (!userData) return;
    
    try {
      await eventService.toggleReminder(eventId, userData.uid);
      // Reload events to reflect changes
      await loadUserEvents();
      onReminder(eventId);
    } catch (error) {
      console.error('Error toggling reminder:', error);
    }
  };

  const filteredEvents = filterEventsByDate(events);
  
  // Calculate counts properly
  const now = new Date();
  const upcomingCount = events.filter(event => {
    const eventDateTime = new Date(`${event.date}T${event.time}`);
    return eventDateTime >= now;
  }).length;
  
  const pastCount = events.filter(event => {
    const eventDateTime = new Date(`${event.date}T${event.time}`);
    return eventDateTime < now;
  }).length;

  if (loading) {
    return (
      <div className="flex-1 p-6 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="loading-pulse text-4xl mb-4">📅</div>
            <p className="text-gray-600">Loading your events...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Events</h1>
          <p className="text-gray-600">Manage your event registrations and reminders</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-lg mr-4">
                <Calendar className="text-blue-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Registered</p>
                <p className="text-2xl font-bold text-gray-900">{events.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-lg mr-4">
                <Clock className="text-green-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Upcoming</p>
                <p className="text-2xl font-bold text-gray-900">{upcomingCount}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="bg-purple-100 p-3 rounded-lg mr-4">
                <Users className="text-purple-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Past Events</p>
                <p className="text-2xl font-bold text-gray-900">{pastCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200">
            <button
              className={`flex items-center px-6 py-4 border-b-2 font-medium text-sm ${
                activeTab === 'upcoming'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('upcoming')}
            >
              <Clock size={16} className="mr-2" />
              Upcoming Events ({upcomingCount})
            </button>
            <button
              className={`flex items-center px-6 py-4 border-b-2 font-medium text-sm ${
                activeTab === 'past'
                  ? 'border-blue-500 text-blue-500'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('past')}
            >
              <Calendar size={16} className="mr-2" />
              Past Events ({pastCount})
            </button>
          </div>
        </div>

        {/* Events Grid */}
        {filteredEvents.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <div className="text-6xl mb-4">
              {activeTab === 'upcoming' ? '🎯' : '📚'}
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {activeTab === 'upcoming' ? 'No upcoming events' : 'No past events'}
            </h3>
            <p className="text-gray-600 mb-4">
              {activeTab === 'upcoming' 
                ? "You haven't registered for any upcoming events yet."
                : "You haven't attended any events yet."
              }
            </p>
            {activeTab === 'upcoming' && (
              <button
                onClick={() => window.location.href = '/'}
                className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium"
              >
                Browse events <ArrowRight size={16} className="ml-1" />
              </button>
            )}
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
    </div>
  );
};

export default MyEvents;