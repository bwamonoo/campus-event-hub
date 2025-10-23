// src/components/EventCard/EventCard.tsx
import React from 'react';
import { Event } from '../../types/event';
import { categoryIcons, categoryColors, categoryLabels } from '../../utils/constants';
import { Calendar, MapPin, Users, Clock, Heart, Bell, GraduationCap } from 'lucide-react';

interface EventCardProps {
  event: Event;
  onRSVP: (eventId: string) => void;
  onReminder: (eventId: string) => void;
  onViewDetails: (event: Event) => void;
}

const EventCard: React.FC<EventCardProps> = ({ event, onRSVP, onReminder, onViewDetails }) => {
  const CategoryIcon = categoryIcons[event.category as keyof typeof categoryIcons];
  const categoryColor = categoryColors[event.category as keyof typeof categoryColors];

  // Check if event is in the past
  const eventDateTime = new Date(`${event.date}T${event.time}`);
  const isPastEvent = eventDateTime < new Date();
  
  // Check if event requires registration
  const requiresRegistration = event.requiresRegistration !== false;

  const getCategoryGradient = (category: string) => {
    const gradientMap = {
      academic: 'from-blue-500 to-blue-600',
      social: 'from-green-500 to-green-600',
      cultural: 'from-purple-500 to-purple-600',
      career: 'from-orange-500 to-orange-600',
      research: 'from-red-500 to-red-600',
      sports: 'from-yellow-500 to-yellow-600'
    };
    return gradientMap[category as keyof typeof gradientMap] || 'from-blue-500 to-blue-600';
  };

  const getIconBgColor = (category: string) => {
    const colorMap = {
      academic: 'bg-blue-100 text-blue-600',
      social: 'bg-green-100 text-green-600',
      cultural: 'bg-purple-100 text-purple-600',
      career: 'bg-orange-100 text-orange-600',
      research: 'bg-red-100 text-red-600',
      sports: 'bg-yellow-100 text-yellow-600'
    };
    return colorMap[category as keyof typeof colorMap] || 'bg-blue-100 text-blue-600';
  };

  const handleRSVPClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isPastEvent && requiresRegistration) {
      onRSVP(event.id);
    }
  };

  const handleReminderClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isPastEvent) {
      onReminder(event.id);
    }
  };

  const handleCardClick = () => {
    onViewDetails(event);
  };

  return (
    <div 
      className="event-card fade-in cursor-pointer group"
      onClick={handleCardClick}
    >
      {/* Gradient header */}
      <div className={`h-1.5 bg-gradient-to-r ${getCategoryGradient(event.category)}`}></div>
      
      <div className="p-4 flex-1 flex flex-col space-y-3">
        {/* Header with category */}
        <div className="flex items-center justify-between">
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getIconBgColor(event.category)} backdrop-blur-sm border border-white/50`}>
            <CategoryIcon size={10} className="mr-1" />
            {categoryLabels[event.category as keyof typeof categoryLabels]}
          </span>
          {event.maxAttendees && (
            <div className="flex items-center text-xs text-slate-600 bg-white/50 backdrop-blur-sm px-1.5 py-0.5 rounded-full border border-white/50">
              <Users size={10} className="mr-0.5" />
              {event.attendeeCount}/{event.maxAttendees}
            </div>
          )}
        </div>

        {/* Title and description */}
        <div className="space-y-1.5 flex-1">
          <h3 className="font-bold text-base text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 leading-tight">
            {event.title}
          </h3>
          <p className="text-slate-600 text-xs leading-relaxed line-clamp-2">
            {event.description}
          </p>
        </div>

        {/* Event details - More compact layout */}
        <div className="space-y-2">
          <div className="flex items-center text-xs text-slate-700">
            <div className="p-1.5 rounded-lg bg-blue-50/80 border border-blue-200/50 mr-2">
              <Calendar size={12} className="text-blue-600" />
            </div>
            <div>
              <div className="font-medium text-slate-900 text-xs">
                {new Date(event.date).toLocaleDateString('en-US', { 
                  weekday: 'short', 
                  month: 'short', 
                  day: 'numeric' 
                })}
              </div>
              <div className="text-slate-600 text-xs">{event.time}</div>
            </div>
          </div>
          
          <div className="flex items-center text-xs text-slate-700">
            <div className="p-1.5 rounded-lg bg-purple-50/80 border border-purple-200/50 mr-2">
              <MapPin size={12} className="text-purple-600" />
            </div>
            <span className="truncate">{event.location}</span>
          </div>
        </div>

        {/* Organizer and duration in a compact row */}
        <div className="flex items-center justify-between text-xs text-slate-600">
          <div className="flex items-center">
            <div className="p-1.5 rounded-lg bg-slate-50/80 border border-slate-200/50 mr-2">
              <GraduationCap size={12} className="text-slate-600" />
            </div>
            <span className="truncate max-w-[120px]">{event.organizer}</span>
          </div>
          {event.duration && (
            <div className="flex items-center">
              <div className="p-1.5 rounded-lg bg-orange-50/80 border border-orange-200/50 mr-1">
                <Clock size={12} className="text-orange-600" />
              </div>
              <span>{event.duration}</span>
            </div>
          )}
        </div>

        {/* Tags - Only show if we have space */}
        {event.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {event.tags.slice(0, 2).map((tag: string, index: number) => (
              <span key={index} className="tag-pill text-xs px-2 py-1">
                {tag}
              </span>
            ))}
            {event.tags.length > 2 && (
              <span className="tag-pill text-xs px-2 py-1">
                +{event.tags.length - 2}
              </span>
            )}
          </div>
        )}

        {/* Action buttons - More compact */}
        <div className="flex gap-2 pt-2">
          {requiresRegistration ? (
            <button
              onClick={handleRSVPClick}
              disabled={isPastEvent}
              className={`btn-scale flex-1 flex items-center justify-center py-2 px-3 rounded-lg font-medium transition-all duration-300 text-sm ${
                isPastEvent
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                  : event.isRSVPed 
                    ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg' 
                    : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg hover:shadow-xl'
              }`}
            >
              <Heart 
                size={14} 
                className={`mr-1.5 ${event.isRSVPed ? 'fill-current' : ''}`} 
              />
              {isPastEvent ? 'Ended' : event.isRSVPed ? 'Registered' : 'Register'}
            </button>
          ) : (
            <button
              className="btn-scale flex-1 flex items-center justify-center py-2 px-3 rounded-lg font-medium bg-gradient-to-r from-slate-500 to-slate-600 text-white shadow-lg hover:shadow-xl text-sm"
              onClick={handleCardClick}
            >
              <Calendar size={14} className="mr-1.5" />
              Details
            </button>
          )}
          
          <button
            onClick={handleReminderClick}
            disabled={isPastEvent}
            className={`btn-scale flex items-center justify-center py-2 px-3 rounded-lg font-medium transition-all duration-300 text-sm ${
              isPastEvent
                ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                : event.hasReminder 
                  ? 'bg-gradient-to-r from-yellow-500 to-amber-600 text-white shadow-lg' 
                  : 'bg-white/80 text-slate-700 border border-slate-200/50 shadow-sm hover:shadow-md'
            }`}
          >
            <Bell size={14} className={event.hasReminder ? 'fill-current' : ''} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventCard;