// src/hooks/usePermissions.ts
import { useAuth } from '../contexts/AuthContext';

export const usePermissions = () => {
  const { userData } = useAuth();

  const canCreateEvents = () => {
    return userData && (userData.role === 'organizer' || userData.role === 'admin');
  };

  const canEditEvent = (eventOrganizerId?: string) => {
    if (!userData) return false;
    if (userData.role === 'admin') return true;
    if (userData.role === 'organizer' && eventOrganizerId === userData.uid) return true;
    return false;
  };

  const canDeleteEvent = (eventOrganizerId?: string) => {
    return canEditEvent(eventOrganizerId); // Same logic as edit
  };

  const isAdmin = () => {
    return userData && userData.role === 'admin';
  };

  const isOrganizer = () => {
    return userData && userData.role === 'organizer';
  };

  const isStudent = () => {
    return userData && userData.role === 'student';
  };

  return {
    canCreateEvents: canCreateEvents(),
    canEditEvent,
    canDeleteEvent,
    isAdmin: isAdmin(),
    isOrganizer: isOrganizer(),
    isStudent: isStudent(),
    userRole: userData?.role
  };
};