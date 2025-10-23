// src/components/Admin/SeedData.tsx
import React, { useState } from 'react';
import { seedSampleEvents, checkExistingEvents } from '../../utils/seedData';
import { useAuth } from '../../contexts/AuthContext';
import { Database, RefreshCw, CheckCircle, AlertCircle, Trash2, Download } from 'lucide-react';
import { collection, getDocs, deleteDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';

const SeedData: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string; count: number } | null>(null);
  const [existingCount, setExistingCount] = useState<number | null>(null);
  const [showDangerZone, setShowDangerZone] = useState(false);
  const { userData } = useAuth();

  // Only show this component to admins in development
  if (userData?.role !== 'admin' || process.env.NODE_ENV !== 'development') {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
        <div className="flex items-center">
          <AlertCircle className="text-yellow-600 mr-2" size={20} />
          <div>
            <h3 className="font-medium text-yellow-800">
              {process.env.NODE_ENV !== 'development' 
                ? 'Development tools are only available in development mode.'
                : 'Admin access required to view development tools.'
              }
            </h3>
            <p className="text-yellow-700 text-sm mt-1">
              {process.env.NODE_ENV !== 'development'
                ? 'These tools are disabled in production for security.'
                : 'You need administrator privileges to access database management tools.'
              }
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleSeedData = async (clearExisting: boolean = false) => {
    setLoading(true);
    setResult(null);
    
    try {
      const result = await seedSampleEvents(clearExisting);
      setResult(result);
      await checkExistingCount();
    } catch (error) {
      setResult({
        success: false,
        message: `Unexpected error: ${error}`,
        count: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const checkExistingCount = async () => {
    const count = await checkExistingEvents();
    setExistingCount(count);
  };

  const handleClearAllEvents = async () => {
    if (!window.confirm('⚠️ This will delete ALL events from the database. This action cannot be undone. Are you sure?')) {
      return;
    }

    setLoading(true);
    try {
      const eventsCollection = collection(db, 'events');
      const snapshot = await getDocs(eventsCollection);
      const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
      
      setResult({
        success: true,
        message: `Successfully deleted ${snapshot.docs.length} events from database.`,
        count: 0
      });
      await checkExistingCount();
    } catch (error) {
      setResult({
        success: false,
        message: `Error clearing events: ${error}`,
        count: 0
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <Database className="text-blue-500 mr-3" size={24} />
          <h2 className="text-lg font-semibold text-gray-900">Database Management</h2>
        </div>
        <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
          Development Only
        </span>
      </div>

      <div className="space-y-4">
        {/* Database Status */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Current Events in Database:</span>
            <span className={`font-bold ${existingCount === 0 ? 'text-red-600' : 'text-green-600'}`}>
              {existingCount !== null ? existingCount : 'Not checked'}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => checkExistingCount()}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 transition-colors"
          >
            <RefreshCw size={16} className="mr-2" />
            Check Count
          </button>

          <button
            onClick={() => handleSeedData(false)}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-colors"
          >
            <Download size={16} className="mr-2" />
            Add Sample Events
          </button>

          <button
            onClick={() => handleSeedData(true)}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 transition-colors"
          >
            <RefreshCw size={16} className="mr-2" />
            Clear & Re-seed All
          </button>
        </div>

        {/* Danger Zone */}
        <div className="border border-red-200 rounded-lg p-4">
          <button
            onClick={() => setShowDangerZone(!showDangerZone)}
            className="flex items-center text-red-700 hover:text-red-800 font-medium"
          >
            <AlertCircle size={16} className="mr-2" />
            Danger Zone
            <span className="ml-2 text-sm">{showDangerZone ? '▲' : '▼'}</span>
          </button>

          {showDangerZone && (
            <div className="mt-3 p-3 bg-red-50 rounded-lg">
              <p className="text-sm text-red-700 mb-3">
                ⚠️ These actions are destructive and cannot be undone.
              </p>
              <button
                onClick={handleClearAllEvents}
                disabled={loading}
                className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                <Trash2 size={16} className="mr-2" />
                Delete All Events
              </button>
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-4">
            <RefreshCw size={20} className="animate-spin text-blue-600 mr-2" />
            <span className="text-blue-600">Processing database operation...</span>
          </div>
        )}

        {/* Result Message */}
        {result && (
          <div className={`p-4 rounded-lg border ${
            result.success 
              ? 'bg-green-50 border-green-200 text-green-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            <div className="flex items-center">
              {result.success ? (
                <CheckCircle size={20} className="mr-2" />
              ) : (
                <AlertCircle size={20} className="mr-2" />
              )}
              <span className="font-medium">{result.message}</span>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="bg-blue-50 p-3 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-1">Quick Reset</h4>
            <p className="text-blue-700 text-xs">
              Use "Clear & Re-seed All" to completely reset your database with fresh sample data.
            </p>
          </div>
          <div className="bg-green-50 p-3 rounded-lg">
            <h4 className="font-medium text-green-900 mb-1">Add More Events</h4>
            <p className="text-green-700 text-xs">
              Use "Add Sample Events" to keep existing events and add more sample data.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeedData;