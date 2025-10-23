// src/pages/Reminders/Reminders.tsx
import React, { useState, useEffect } from 'react';
import { Event } from '../../types/event';
import { eventService } from '../../services/eventService';
import EventCard from '../../components/EventCard/EventCard';
import { useAuth } from '../../contexts/AuthContext';
import { Bell, Calendar, Clock, MapPin } from 'lucide-react';

interface RemindersProps {
  onViewEventDetails: (event: Event) => void;
  onRSVP: (eventId: string) => void;
  onReminder: (eventId: string) => void;
}

const Reminders: React.FC<RemindersProps> = ({ onViewEventDetails, onRSVP, onReminder }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const { userData } = useAuth();

  useEffect(() => {
    loadReminderEvents();
  }, [userData]);

  const loadReminderEvents = async () => {
    if (!userData) return;
    
    try {
      setLoading(true);
      // Get all events first
      const allEvents = await eventService.getEvents(userData.uid);
      
      // Then get user's reminders and filter events
      const userReminders = await eventService.getUserReminders(userData.uid);
      const reminderEvents = allEvents.filter(event => 
        userReminders.includes(event.id)
      );
      
      setEvents(reminderEvents);
    } catch (error) {
      console.error('Error loading reminder events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRSVP = async (eventId: string) => {
    if (!userData) return;
    
    try {
      await eventService.toggleRSVP(eventId, userData.uid);
      await loadReminderEvents();
      onRSVP(eventId);
    } catch (error) {
      console.error('Error toggling RSVP:', error);
    }
  };

  const handleReminder = async (eventId: string) => {
    if (!userData) return;
    
    try {
      await eventService.toggleReminder(eventId, userData.uid);
      await loadReminderEvents();
      onReminder(eventId);
    } catch (error) {
      console.error('Error toggling reminder:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-6 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="loading-pulse text-4xl mb-4">🔔</div>
            <p className="text-gray-600">Loading your reminders...</p>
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
          <div className="flex items-center mb-2">
            <Bell className="text-blue-500 mr-3" size={32} />
            <h1 className="text-3xl font-bold text-gray-900">My Reminders</h1>
          </div>
          <p className="text-gray-600">
            Events you've set reminders for. You'll be notified before they start.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-lg mr-4">
                <Bell className="text-blue-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Reminders</p>
                <p className="text-2xl font-bold text-gray-900">{events.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-lg mr-4">
                <Calendar className="text-green-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">This Week</p>
                <p className="text-2xl font-bold text-gray-900">
                  {events.filter(event => {
                    const eventDate = new Date(`${event.date}T${event.time}`);
                    const now = new Date();
                    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
                    return eventDate >= now && eventDate <= nextWeek;
                  }).length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Events Grid - Same as MyEvents page */}
        {events.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <div className="text-6xl mb-4">🔔</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No reminders set</h3>
            <p className="text-gray-600 mb-4">
              Set reminders for events you're interested in to get notified before they start.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {events.map(event => (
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

export default Reminders;