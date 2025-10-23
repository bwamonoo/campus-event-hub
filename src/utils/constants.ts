import { Event, EventCategory, Department } from '../types/event';
import { Calendar, MapPin, Users, Clock, Heart, Bell, Search, Filter, GraduationCap, BookOpen, Palette, Briefcase, FlaskConical, Trophy, Home, User, Star } from 'lucide-react';

export const categoryIcons = {
  academic: BookOpen,
  social: Users,
  cultural: Palette,
  career: Briefcase,
  research: FlaskConical,
  sports: Trophy
};

export const categoryColors = {
  academic: 'primary',
  social: 'success',
  cultural: 'warning',
  career: 'info',
  research: 'danger',
  sports: 'secondary'
};

export const categoryLabels: Record<EventCategory, string> = {
  academic: 'Academic',
  social: 'Social',
  cultural: 'Cultural',
  career: 'Career',
  research: 'Research',
  sports: 'Sports'
};

export const departmentOptions = [
  { value: 'all', label: 'All Departments' },
  { value: 'computer-science', label: 'Computer Science' },
  { value: 'engineering', label: 'Engineering' },
  { value: 'business', label: 'Business' },
  { value: 'arts', label: 'Arts' },
  { value: 'sciences', label: 'Sciences' }
];

export const categoryOptions = [
  { value: 'all', label: 'All Categories' },
  { value: 'academic', label: 'Academic' },
  { value: 'social', label: 'Social' },
  { value: 'cultural', label: 'Cultural' },
  { value: 'career', label: 'Career' },
  { value: 'research', label: 'Research' },
  { value: 'sports', label: 'Sports' }
];

export const navigationItems = [
  { icon: Home, label: 'Dashboard', path: '/' },
  { icon: Star, label: 'My Events', path: '/my-events' },
  { icon: User, label: 'Profile', path: '/profile' }
];