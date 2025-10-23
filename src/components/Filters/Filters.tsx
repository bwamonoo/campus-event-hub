// src/components/Filters/Filters.tsx
import React from 'react';
import { FilterState } from '../../types/event';
import { departmentOptions, categoryOptions } from '../../utils/constants';
import { Search, Filter, Calendar } from 'lucide-react';

interface FiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  eventCount: number;
}

const Filters: React.FC<FiltersProps> = ({ filters, onFiltersChange, eventCount }) => {
  const handleCategoryChange = (category: string) => {
    onFiltersChange({
      ...filters,
      category: category as FilterState['category']
    });
  };

  const handleDepartmentChange = (department: string) => {
    onFiltersChange({
      ...filters,
      department: department as FilterState['department']
    });
  };

  const handleSearchChange = (query: string) => {
    onFiltersChange({
      ...filters,
      searchQuery: query
    });
  };

  return (
    <div className="glass rounded-2xl p-6 mb-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Campus Events</h2>
          <p className="text-slate-600 mt-1 text-sm">
            Showing {eventCount} events
            {filters.category !== 'all' && ` in ${filters.category}`}
            {filters.department !== 'all' && ` from ${filters.department.replace('-', ' ')}`}
          </p>
        </div>
        
        {/* Search Bar */}
        <div className="relative lg:w-80">
          <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search events, tags, locations..."
            className="search-box w-full pl-10 pr-4 py-3"
            value={filters.searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>
      </div>

      {/* Filter Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Category Filter */}
        <div>
          <label className="flex items-center text-sm font-medium text-slate-700 mb-3">
            <Filter size={16} className="mr-2" />
            Category
          </label>
          <div className="flex flex-wrap gap-2">
            {categoryOptions.map(option => (
              <button
                key={option.value}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 backdrop-blur-sm border ${
                  filters.category === option.value
                    ? 'bg-white/80 text-blue-600 border-blue-300/50 shadow-md'
                    : 'bg-white/60 text-slate-700 border-slate-200/50 hover:bg-white/80 hover:border-slate-300/50'
                }`}
                onClick={() => handleCategoryChange(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Department Filter */}
        <div>
          <label className="flex items-center text-sm font-medium text-slate-700 mb-3">
            <Calendar size={16} className="mr-2" />
            Department
          </label>
          <div className="flex flex-wrap gap-2">
            {departmentOptions.map(option => (
              <button
                key={option.value}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 backdrop-blur-sm border ${
                  filters.department === option.value
                    ? 'bg-white/80 text-blue-600 border-blue-300/50 shadow-md'
                    : 'bg-white/60 text-slate-700 border-slate-200/50 hover:bg-white/80 hover:border-slate-300/50'
                }`}
                onClick={() => handleDepartmentChange(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Filters;