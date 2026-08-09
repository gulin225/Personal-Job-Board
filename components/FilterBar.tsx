'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, LayoutGrid, Table as TableIcon, Filter, X, Check, ChevronDown } from 'lucide-react';
import { CATEGORIES } from '@/lib/jobs/relevance';

interface FilterBarProps {
  filters: {
    search: string;
    categories: string[];
    employmentTypes: string[];
    workArrangement: string;
    location: string;
    datePostedDays: string;
    sortBy: string;
    maxExperience: string;
  };
  setFilters: (f: any) => void;
  viewMode: 'grid' | 'table';
  setViewMode: (v: 'grid' | 'table') => void;
  onReset: () => void;
}

export function FilterBar({ filters, setFilters, viewMode, setViewMode, onReset }: FilterBarProps) {
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showEmploymentDropdown, setShowEmploymentDropdown] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const availableEmploymentTypes = ['Internship', 'Co-op', 'New Grad', 'Entry Level', 'Full Time'];
  const workArrangements = ['Remote', 'Hybrid', 'On-site'];
  const dateRanges = [
    { label: 'Posted/discovered in 24h', value: '1' },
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

  // Close popovers on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowCategoryDropdown(false);
        setShowEmploymentDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleCategory = (cat: string) => {
    const current = filters.categories || [];
    const updated = current.includes(cat) ? current.filter((c) => c !== cat) : [...current, cat];
    setFilters({ ...filters, categories: updated });
  };

  const toggleEmploymentType = (type: string) => {
    const current = filters.employmentTypes || [];
    const updated = current.includes(type) ? current.filter((t) => t !== type) : [...current, type];
    setFilters({ ...filters, employmentTypes: updated });
  };

  const hasActiveFilters =
    filters.search ||
    (filters.categories && filters.categories.length > 0) ||
    (filters.employmentTypes && filters.employmentTypes.length > 0) ||
    filters.workArrangement ||
    filters.location ||
    filters.datePostedDays ||
    filters.maxExperience;

  return (
    <div ref={containerRef} className="glass-panel p-4 rounded-xl border border-border mb-6 space-y-4 relative z-50 overflow-visible">
      {/* Top row: Search input, Sort, View Toggle */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            aria-label="Search jobs"
            type="text"
            placeholder="Search FPGA, C++, Embedded C, Verilog, NVidia, Hardware intern..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all placeholder:text-muted-foreground"
          />
          {filters.search && (
            <button
              aria-label="Clear search"
              onClick={() => setFilters({ ...filters, search: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Sort jobs"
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
              aria-label="Card view"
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
              aria-label="Table view"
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
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/60 relative z-50">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-semibold uppercase tracking-wider mr-1">
          <Filter className="w-3.5 h-3.5 text-blue-500" />
          <span>Filters:</span>
        </div>

        {/* Multi-Select Category Dropdown */}
        <div className="relative z-50">
          <button
            onClick={() => {
              setShowCategoryDropdown(!showCategoryDropdown);
              setShowEmploymentDropdown(false);
            }}
            className="flex items-center gap-1.5 bg-background border border-border rounded-lg px-3 py-1.5 text-xs font-medium text-foreground hover:border-blue-500/40 cursor-pointer"
          >
            <span>
              {filters.categories.length === 0
                ? 'All Categories'
                : `Categories (${filters.categories.length})`}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
          </button>

          {showCategoryDropdown && (
            <div className="absolute left-0 top-full mt-2 w-64 max-h-72 overflow-y-auto bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl p-2 z-[9999] animate-in fade-in">
              <div className="text-[11px] font-bold text-muted-foreground px-2 py-1 uppercase tracking-wider border-b border-slate-800 mb-1">
                Multi-Select Categories
              </div>
              {CATEGORIES.map((cat) => {
                const isSelected = filters.categories.includes(cat);
                return (
                  <button
                    key={cat}
                    onClick={() => toggleCategory(cat)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors text-left ${
                      isSelected
                        ? 'bg-blue-600/20 text-blue-400 font-semibold'
                        : 'text-foreground hover:bg-slate-800'
                    }`}
                  >
                    <span>{cat}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-blue-500" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Multi-Select Employment Type Dropdown */}
        <div className="relative z-50">
          <button
            onClick={() => {
              setShowEmploymentDropdown(!showEmploymentDropdown);
              setShowCategoryDropdown(false);
            }}
            className="flex items-center gap-1.5 bg-background border border-border rounded-lg px-3 py-1.5 text-xs font-medium text-foreground hover:border-blue-500/40 cursor-pointer"
          >
            <span>
              {filters.employmentTypes.length === 0
                ? 'All Job Types'
                : `Job Types (${filters.employmentTypes.length})`}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
          </button>

          {showEmploymentDropdown && (
            <div className="absolute left-0 top-full mt-2 w-56 bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl p-2 z-[9999] animate-in fade-in">
              <div className="text-[11px] font-bold text-muted-foreground px-2 py-1 uppercase tracking-wider border-b border-slate-800 mb-1">
                Multi-Select Job Types
              </div>
              {availableEmploymentTypes.map((type) => {
                const isSelected = filters.employmentTypes.includes(type);
                return (
                  <button
                    key={type}
                    onClick={() => toggleEmploymentType(type)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors text-left ${
                      isSelected
                        ? 'bg-purple-500/20 text-purple-400 font-semibold'
                        : 'text-foreground hover:bg-slate-800'
                    }`}
                  >
                    <span>{type}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-purple-400" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Work Arrangement */}
        <select
          aria-label="Work arrangement"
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
          aria-label="Date posted"
          value={filters.datePostedDays}
          onChange={(e) => setFilters({ ...filters, datePostedDays: e.target.value })}
          className="bg-background border border-border rounded-lg px-2.5 py-1.5 text-xs font-medium text-foreground focus:outline-none cursor-pointer"
        >
          <option value="">Posted/discovered (Any time)</option>
          {dateRanges.map((dr) => (
            <option key={dr.value} value={dr.value}>
              {dr.label}
            </option>
          ))}
        </select>

        {/* Experience Level */}
        <select
          aria-label="Maximum experience"
          value={filters.maxExperience}
          onChange={(e) => setFilters({ ...filters, maxExperience: e.target.value })}
          className={`border rounded-lg px-2.5 py-1.5 text-xs font-medium focus:outline-none cursor-pointer transition-colors ${
            filters.maxExperience && filters.maxExperience !== ''
              ? 'bg-rose-500/10 border-rose-500/40 text-rose-400 font-semibold'
              : 'bg-background border-border text-foreground'
          }`}
        >
          <option value="">Early Career (0–4 Yrs, No Senior)</option>
          <option value="0">Entry Level Only (0–2 Yrs)</option>
          <option value="2">Up to 2 Years</option>
          <option value="3">Up to 3 Years</option>
          <option value="4">Up to 4 Years</option>
          <option value="all">Include Senior & 5+ Yr Roles</option>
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
            Clear All
          </button>
        )}
      </div>

      {/* Selected Filter Tags Pills */}
      {(filters.categories.length > 0 || filters.employmentTypes.length > 0) && (
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-border/40">
          <span className="text-[11px] text-muted-foreground font-semibold">Active Tags:</span>
          {filters.categories.map((cat) => (
            <span
              key={cat}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20"
            >
              {cat}
              <button onClick={() => toggleCategory(cat)} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          {filters.employmentTypes.map((type) => (
            <span
              key={type}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20"
            >
              {type}
              <button onClick={() => toggleEmploymentType(type)} className="hover:text-white">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
