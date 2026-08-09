'use client';

import { Search, LayoutGrid, Table as TableIcon, Filter, X, MapPin, Calendar, Clock } from 'lucide-react';
import { CATEGORIES } from '@/lib/jobs/relevance';

interface FilterBarProps {
  filters: {
    search: string;
    category: string;
    employmentType: string;
    workArrangement: string;
    location: string;
    datePostedDays: string;
    sortBy: string;
  };
  setFilters: (f: any) => void;
  viewMode: 'grid' | 'table';
  setViewMode: (v: 'grid' | 'table') => void;
  onReset: () => void;
}

export function FilterBar({ filters, setFilters, viewMode, setViewMode, onReset }: FilterBarProps) {
  const employmentTypes = ['Internship', 'Co-op', 'New Grad', 'Entry Level', 'Full Time'];
  const workArrangements = ['Remote', 'Hybrid', 'On-site'];
  const dateRanges = [
    { label: 'Last 24h', value: '1' },
    { label: 'Last 3 days', value: '3' },
    { label: 'Last 7 days', value: '7' },
    { label: 'Last 14 days', value: '14' },
    { label: 'Last 30 days', value: '30' },
  ];
  const quickLocations = [
    { label: 'United States', value: 'United States' },
    { label: 'Texas', value: 'TX' },
    { label: 'California', value: 'CA' },
    { label: 'Remote', value: 'Remote' },
  ];

  const hasActiveFilters =
    filters.search ||
    filters.category ||
    filters.employmentType ||
    filters.workArrangement ||
    filters.location ||
    filters.datePostedDays;

  return (
    <div className="glass-panel p-4 rounded-xl border border-border mb-6 space-y-4">
      {/* Top row: Search input, Sort, View Toggle */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search FPGA, C++, Embedded C, Verilog, NVidia, Hardware intern..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all placeholder:text-muted-foreground"
          />
          {filters.search && (
            <button
              onClick={() => setFilters({ ...filters, search: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filters.sortBy}
            onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
            className="bg-background border border-border rounded-lg px-3 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/30 cursor-pointer"
          >
            <option value="newest">Newest Posted First</option>
            <option value="relevance">Highest Relevance</option>
            <option value="discovered">Recently Discovered</option>
            <option value="company">Company Name</option>
            <option value="title">Job Title</option>
            <option value="oldest">Oldest Posted First</option>
          </select>

          <div className="flex items-center bg-background border border-border rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md text-xs font-medium transition-all ${
                viewMode === 'grid'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              title="Card View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md text-xs font-medium transition-all ${
                viewMode === 'table'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              title="Table View"
            >
              <TableIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Filter Options Row */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/60">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-semibold uppercase tracking-wider mr-1">
          <Filter className="w-3.5 h-3.5 text-blue-500" />
          <span>Filters:</span>
        </div>

        {/* Category Select */}
        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          className="bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs font-medium text-foreground focus:outline-none cursor-pointer"
        >
          <option value="">All Categories ({CATEGORIES.length})</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {/* Employment Type */}
        <select
          value={filters.employmentType}
          onChange={(e) => setFilters({ ...filters, employmentType: e.target.value })}
          className="bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs font-medium text-foreground focus:outline-none cursor-pointer"
        >
          <option value="">All Employment Types</option>
          {employmentTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        {/* Work Arrangement */}
        <select
          value={filters.workArrangement}
          onChange={(e) => setFilters({ ...filters, workArrangement: e.target.value })}
          className="bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs font-medium text-foreground focus:outline-none cursor-pointer"
        >
          <option value="">Work Arrangement</option>
          {workArrangements.map((wa) => (
            <option key={wa} value={wa}>
              {wa}
            </option>
          ))}
        </select>

        {/* Date Posted */}
        <select
          value={filters.datePostedDays}
          onChange={(e) => setFilters({ ...filters, datePostedDays: e.target.value })}
          className="bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs font-medium text-foreground focus:outline-none cursor-pointer"
        >
          <option value="">Date Posted (Any time)</option>
          {dateRanges.map((dr) => (
            <option key={dr.value} value={dr.value}>
              {dr.label}
            </option>
          ))}
        </select>

        {/* Quick Location Pills */}
        <div className="flex items-center gap-1 ml-auto">
          <span className="text-[11px] text-muted-foreground mr-1 hidden lg:inline">Quick loc:</span>
          {quickLocations.map((loc) => {
            const isSelected = filters.location === loc.value;
            return (
              <button
                key={loc.value}
                onClick={() => setFilters({ ...filters, location: isSelected ? '' : loc.value })}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-background text-muted-foreground border-border hover:border-foreground/30'
                }`}
              >
                {loc.label}
              </button>
            );
          })}
        </div>

        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="flex items-center gap-1 text-xs text-rose-500 hover:text-rose-600 font-medium px-2 py-1 rounded-lg hover:bg-rose-500/10 transition-colors ml-2"
          >
            <X className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
