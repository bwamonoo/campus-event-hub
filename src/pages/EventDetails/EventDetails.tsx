// src/pages/EventDetails/EventDetails.tsx
import React from 'react';
import { Event } from '../../types/event';
import { categoryIcons, categoryColors, categoryLabels } from '../../utils/constants';
import { Calendar, MapPin, Users, Clock, Heart, Bell, GraduationCap, ArrowLeft, Mail, Globe, Share2, Download } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface EventDetailsProps {
  event: Event;
  onBack: () => void;
  onRSVP: (eventId: string) => void;
  onReminder: (eventId: string) => void;
}

const EventDetails: React.FC<EventDetailsProps> = ({ event, onBack, onRSVP, onReminder }) => {
  const { userData } = useAuth();
  const CategoryIcon = categoryIcons[event.category];
  
  const eventDateTime = new Date(`${event.date}T${event.time}`);
  const isPastEvent = eventDateTime < new Date();
  const requiresRegistration = event.requiresRegistration !== false;

  const getCategoryGradient = (category: string) => {
    const gradientMap = {
      academic: 'from-blue-600 via-blue-700 to-purple-700',
      social: 'from-green-600 via-green-700 to-emerald-700',
      cultural: 'from-purple-600 via-purple-700 to-pink-700',
      career: 'from-orange-600 via-orange-700 to-red-700',
      research: 'from-red-600 via-red-700 to-rose-700',
      sports: 'from-yellow-600 via-yellow-700 to-amber-700'
    };
    return gradientMap[event.category as keyof typeof gradientMap] || 'from-blue-600 via-blue-700 to-purple-700';
  };

  const handleRSVP = () => {
    if (!userData) {
      alert('Please log in to RSVP for events');
      return;
    }
    onRSVP(event.id);
  };

  const handleReminder = () => {
    if (!userData) {
      alert('Please log in to set reminders');
      return;
    }
    onReminder(event.id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20">
      {/* Hero Header */}
      <div className={`bg-gradient-to-r ${getCategoryGradient(event.category)} text-white`}>
        <div className="max-w-6xl mx-auto px-6 py-8">
          <button
            onClick={onBack}
            className="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-white/90 transition-all duration-300 hover:bg-white/20 hover:text-white backdrop-blur-sm mb-6 -ml-2"
          >
            <ArrowLeft size={20} className="mr-2" />
            <span>Back to Events</span>
          </button>
          
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-white/20 backdrop-blur-sm border border-white/30">
                <CategoryIcon size={16} className="mr-2" />
                {categoryLabels[event.category]}
              </span>
              {!requiresRegistration && (
                <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-white/20 backdrop-blur-sm border border-white/30">
                  No Registration Required
                </span>
              )}
            </div>
            
            <h1 className="text-4xl font-bold text-white leading-tight">
              {event.title}
            </h1>
            
            <p className="text-blue-50/90 text-lg max-w-3xl leading-relaxed">
              {event.description}
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              {requiresRegistration && (
                <button
                  onClick={handleRSVP}
                  disabled={isPastEvent}
                  className={`inline-flex items-center justify-center rounded-xl px-6 py-3 font-medium transition-all duration-300 ${
                    isPastEvent
                      ? 'bg-white/20 text-white/70 cursor-not-allowed'
                      : event.isRSVPed 
                        ? 'bg-white text-green-600 hover:bg-green-50' 
                        : 'bg-white text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  <Heart size={20} className={`mr-2 ${event.isRSVPed ? 'fill-current' : ''}`} />
                  {isPastEvent ? 'Event Ended' : event.isRSVPed ? 'Registered' : 'Register for Event'}
                </button>
              )}
              
              <button
                onClick={handleReminder}
                disabled={isPastEvent}
                className={`inline-flex items-center justify-center rounded-xl px-6 py-3 font-medium transition-all duration-300 backdrop-blur-sm border ${
                  isPastEvent
                    ? 'bg-white/20 text-white/70 border-white/30 cursor-not-allowed'
                    : event.hasReminder 
                      ? 'bg-amber-500/20 text-amber-100 border-amber-400/30 hover:bg-amber-500/30' 
                      : 'bg-white/10 text-white border-white/30 hover:bg-white/20'
                }`}
              >
                <Bell size={20} className={`mr-2 ${event.hasReminder ? 'fill-current' : ''}`} />
                {isPastEvent ? 'Event Ended' : event.hasReminder ? 'Reminder Set' : 'Set Reminder'}
              </button>
              
              <button className="inline-flex items-center justify-center rounded-xl px-6 py-3 font-medium bg-white/10 text-white border border-white/30 backdrop-blur-sm transition-all duration-300 hover:bg-white/20">
                <Share2 size={20} className="mr-2" />
                Share Event
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Quick Info Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="rounded-2xl glass p-6">
            <div className="flex items-start gap-4">
              <div className="icon-container bg-blue-100/80 border-blue-200/50">
                <Calendar size={24} className="text-blue-600" />
              </div>
              <div className="flex-1">
                <div className="text-slate-600 text-sm font-medium">Date & Time</div>
                <div className="text-slate-900 font-semibold mt-1">
                  {new Date(event.date).toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </div>
                <div className="text-slate-700">{event.time}</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl glass p-6">
            <div className="flex items-start gap-4">
              <div className="icon-container bg-purple-100/80 border-purple-200/50">
                <MapPin size={24} className="text-purple-600" />
              </div>
              <div className="flex-1">
                <div className="text-slate-600 text-sm font-medium">Location</div>
                <div className="text-slate-900 font-semibold mt-1">{event.location}</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl glass p-6">
            <div className="flex items-start gap-4">
              <div className="icon-container bg-orange-100/80 border-orange-200/50">
                <Clock size={24} className="text-orange-600" />
              </div>
              <div className="flex-1">
                <div className="text-slate-600 text-sm font-medium">Duration</div>
                <div className="text-slate-900 font-semibold mt-1">{event.duration || 'Not specified'}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* About Section */}
            <div className="rounded-2xl glass p-8">
              <h3 className="text-xl font-bold text-slate-900 mb-4">About This Event</h3>
              <div className="prose prose-slate max-w-none">
                <p className="text-slate-700 leading-relaxed text-lg">
                  {event.fullDescription || event.description}
                </p>
              </div>
            </div>

            {/* Tags */}
            {event.tags.length > 0 && (
              <div className="rounded-2xl glass p-8">
                <h3 className="text-xl font-bold text-slate-900 mb-4">Tags & Categories</h3>
                <div className="flex flex-wrap gap-3">
                  {event.tags.map((tag, index) => (
                    <span key={index} className="tag-pill text-base px-4 py-2">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Organizer Info */}
            <div className="rounded-2xl glass p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="icon-container bg-slate-100/80 border-slate-200/50">
                  <GraduationCap size={20} className="text-slate-600" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Organized By</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="relative flex h-12 w-12 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg">
                    <span className="flex h-full w-full items-center justify-center text-white font-bold text-sm">
                      {event.organizer.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-slate-900">{event.organizer}</div>
                  </div>
                </div>
                
                {(event.contactEmail || event.website) && (
                  <div className="space-y-2 pt-4 border-t border-slate-200/50">
                    {event.contactEmail && (
                      <div className="flex items-center gap-3 text-slate-700 hover:text-blue-600 transition-colors cursor-pointer">
                        <Mail size={16} />
                        <span className="text-sm">{event.contactEmail}</span>
                      </div>
                    )}
                    {event.website && (
                      <div className="flex items-center gap-3 text-slate-700 hover:text-blue-600 transition-colors cursor-pointer">
                        <Globe size={16} />
                        <span className="text-sm">Event Website</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Attendance Info */}
            {requiresRegistration && (
              <div className="rounded-2xl glass p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="icon-container bg-green-100/80 border-green-200/50">
                    <Users size={20} className="text-green-600" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">Attendance</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Registered</span>
                    <span className="font-semibold text-slate-900">{event.attendeeCount}</span>
                  </div>
                  {event.maxAttendees && (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600">Capacity</span>
                      <span className="font-semibold text-slate-900">{event.maxAttendees}</span>
                    </div>
                  )}
                  <div className="w-full bg-slate-200/50 rounded-full h-2 mt-2">
                    <div 
                      className="bg-gradient-to-r from-green-500 to-emerald-600 h-2 rounded-full transition-all duration-500"
                      style={{ 
                        width: event.maxAttendees 
                          ? `${Math.min(100, (event.attendeeCount / event.maxAttendees) * 100)}%` 
                          : `${Math.min(100, event.attendeeCount)}%` 
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Action Bar */}
        <div className="rounded-2xl glass shadow-xl sticky bottom-6 p-6 mt-8 border border-white/50">
          <div className="flex items-center justify-between gap-6 flex-wrap">
            <div className="flex-1 min-w-0">
              <div className="text-slate-900 font-semibold">Ready to attend this event?</div>
              <div className="text-slate-600 text-sm">
                {new Date(event.date).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'long', 
                  day: 'numeric' 
                })} at {event.time}
              </div>
            </div>
            <div className="flex gap-4 flex-wrap">
              <button className="inline-flex items-center justify-center rounded-xl px-5 py-3 font-medium bg-white/80 text-slate-700 border border-slate-200/50 transition-all duration-300 hover:bg-white hover:shadow-md">
                <Download size={18} className="mr-2" />
                Add to Calendar
              </button>
              {requiresRegistration && (
                <button
                  onClick={handleRSVP}
                  disabled={isPastEvent}
                  className={`inline-flex items-center justify-center rounded-xl px-6 py-3 font-medium transition-all duration-300 ${
                    isPastEvent
                      ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                      : event.isRSVPed 
                        ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg hover:shadow-xl' 
                        : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg hover:shadow-xl'
                  }`}
                >
                  <Heart size={18} className={`mr-2 ${event.isRSVPed ? 'fill-current' : ''}`} />
                  {isPastEvent ? 'Event Ended' : event.isRSVPed ? 'Registered' : 'Register Now'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;