// src/App.tsx
import React, { useState, useEffect } from 'react';
import { Event } from './types/event';
import Sidebar from './components/Sidebar/Sidebar';
import Dashboard from './pages/Dashboard/Dashboard';
import EventDetails from './pages/EventDetails/EventDetails';
import Reminders from './pages/Reminders/Reminders';
import MyEvents from './pages/MyEvents/MyEvents';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import { eventService } from './services/eventService';
import { useAuth } from './contexts/AuthContext';
import { AuthProvider } from './contexts/AuthContext';
import './styles/globals.css';
import CreateEvent from './pages/CreateEvent/CreateEvent';
import SeedData from './components/Admin/SeedData';
import { Menu } from 'lucide-react';

type AppView = 'dashboard' | 'event-details' | 'my-events' | 'create-event' | 'admin' | 'reminders';

const AppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [eventStats, setEventStats] = useState({
    total: 0,
    rsvped: 0,
    upcoming: 0
  });
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const { userData, loading } = useAuth();

  // sidebar open state for mobile overlay
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    updateEventStats();
  }, [events, userData]);

  const loadEvents = async () => {
    try {
      const eventsData = await eventService.getEvents();
      setEvents(eventsData);
    } catch (error) {
      console.error('Error loading events:', error);
    }
  };

  const updateEventStats = () => {
    const now = new Date();
    const total = events.length;

    const rsvped = events.filter((event: Event) => event.isRSVPed).length;

    const upcoming = events.filter((event: Event) => {
      const eventDate = new Date(`${event.date}T${event.time}`);
      return eventDate > now;
    }).length;

    setEventStats({ total, rsvped, upcoming });
  };

  const handleViewEventDetails = (event: Event) => {
    setSelectedEvent(event);
    setCurrentView('event-details');
  };

  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
    setSelectedEvent(null);
  };

  const handleRSVP = async (eventId: string) => {
    if (!userData) return;

    try {
      await eventService.toggleRSVP(eventId, userData.uid);
      setEvents(events.map((event: Event) =>
        event.id === eventId
          ? {
              ...event,
              isRSVPed: !event.isRSVPed,
              attendeeCount: event.isRSVPed ? event.attendeeCount - 1 : event.attendeeCount + 1
            }
          : event
      ));
    } catch (error) {
      console.error('Error toggling RSVP:', error);
    }
  };

  const handleReminder = async (eventId: string) => {
    if (!userData) return;

    try {
      await eventService.toggleReminder(eventId, userData.uid);
      setEvents(events.map((event: Event) =>
        event.id === eventId
          ? { ...event, hasReminder: !event.hasReminder }
          : event
      ));
    } catch (error) {
      console.error('Error toggling reminder:', error);
    }
  };

  const handleViewChange = (view: string) => {
    if (view === '/') {
      setCurrentView('dashboard');
    } else if (view === '/my-events') {
      setCurrentView('my-events');
    } else if (view === '/reminders') {
      setCurrentView('reminders');
    } else if (view === 'create-event') {
      setCurrentView('create-event');
    } else if (view === 'admin') {
      setCurrentView('admin');
    }
    // close mobile sidebar when changing views
    setSidebarOpen(false);
  };

  const toggleAuthMode = () => {
    setAuthMode(authMode === 'login' ? 'register' : 'login');
  };

  // Show authentication screens if user is not logged in
  if (!userData && !loading) {
    return authMode === 'login' ? (
      <Login onToggleMode={toggleAuthMode} />
    ) : (
      <Register onToggleMode={toggleAuthMode} />
    );
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case 'event-details':
        return selectedEvent ? (
          <EventDetails
            event={selectedEvent}
            onBack={handleBackToDashboard}
            onRSVP={handleRSVP}
            onReminder={handleReminder}
          />
        ) : null;

      case 'my-events':
        return (
          <MyEvents
            onViewEventDetails={handleViewEventDetails}
            onRSVP={handleRSVP}
            onReminder={handleReminder}
          />
        );

      case 'create-event':
        if (!userData || (userData.role !== 'organizer' && userData.role !== 'admin')) {
          setCurrentView('dashboard');
          return null;
        }
        return <CreateEvent onBack={handleBackToDashboard} />;

      case 'admin':
        if (!userData || userData.role !== 'admin') {
          setCurrentView('dashboard');
          return null;
        }
        return (
          <div className="flex-1 p-6 bg-gray-50 min-h-screen">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-3xl font-bold text-gray-900 mb-6">Admin Panel</h1>
              <SeedData />
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Admin Features</h2>
                <p className="text-gray-600">
                  Admin dashboard for managing users, events, and system settings.
                  {process.env.NODE_ENV === 'development' && (
                    <span className="block mt-2 text-blue-600">
                      Development tools are enabled.
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>
        );

      case 'reminders':
        return (
          <Reminders
            onViewEventDetails={handleViewEventDetails}
            onRSVP={handleRSVP}
            onReminder={handleReminder}
          />
        );

      default:
        return (
          <div className="flex-1 flex flex-col">
            <Dashboard onViewEventDetails={handleViewEventDetails} />
          </div>
        );
    }
  };

  return (
    <div className="flex">
      <Sidebar
        activeView={currentView === 'dashboard' ? '/' :
                    currentView === 'my-events' ? '/my-events' :
                    currentView === 'reminders' ? '/reminders' :
                    currentView === 'create-event' ? 'create-event' :
                    currentView === 'admin' ? 'admin' : '/'}
        onViewChange={handleViewChange}
        eventStats={eventStats}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main content area: md:ml-64 matches sidebar width (w-64) */}
      <main className="flex-1 min-h-screen bg-gray-50 md:ml-64">
        {/* Top bar for mobile - hamburger to open sidebar */}
        <div className="md:hidden flex items-center justify-between p-3 bg-white/0 border-b border-gray-200/10">
          <button
            className="p-2 rounded-md hover:bg-gray-100"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu size={20} />
          </button>

          {/* Optional: app title on small screens */}
          <div className="text-lg font-semibold text-gray-900">Campus Event Hub</div>
          <div style={{ width: 36 }} /> {/* spacer to balance header */}
        </div>

        {renderCurrentView()}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
