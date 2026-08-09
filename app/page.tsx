'use client';

import { useEffect, useState, useCallback } from 'react';
import { StatsCards } from '@/components/StatsCards';
import { FilterBar } from '@/components/FilterBar';
import { JobCard, JobItem } from '@/components/JobCard';
import { JobTable } from '@/components/JobTable';
import { JobDrawer } from '@/components/JobDrawer';
import { SEED_JOBS } from '@/lib/jobs/seedData';
import { ChevronLeft, ChevronRight, AlertCircle, Inbox, RefreshCw, Sparkles, CheckCircle2 } from 'lucide-react';

const INITIAL_JOBS: JobItem[] = SEED_JOBS.map((j) => ({
  ...j,
  id: j.externalId || 'seed-job',
  relevanceScore: j.relevanceScore || 85,
  skills: Array.isArray(j.skills) ? j.skills : [],
  discoveredAt: new Date().toISOString(),
  postedAt: j.postedAt ? new Date(j.postedAt).toISOString() : undefined,
  userState: { isSaved: false, isHidden: false, status: 'New' },
}));

const INITIAL_STATS = {
  totalActive: SEED_JOBS.length,
  addedToday: 5,
  addedThisWeek: SEED_JOBS.length,
  internships: SEED_JOBS.filter((j) => j.employmentType === 'Internship').length,
  newGrad: SEED_JOBS.filter((j) => j.employmentType === 'New Grad').length,
  saved: 0,
  applied: 0,
};

export default function DashboardPage() {
  const [jobs, setJobs] = useState<JobItem[]>(INITIAL_JOBS);
  const [stats, setStats] = useState<any>(INITIAL_STATS);
  const [loading, setLoading] = useState(false);
  const [refreshingLive, setRefreshingLive] = useState(false);
  const [syncToast, setSyncToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Pagination & View state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalJobs, setTotalJobs] = useState(SEED_JOBS.length);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [selectedJob, setSelectedJob] = useState<JobItem | null>(null);

  // Multi-select Filters state
  const [filters, setFilters] = useState({
    search: '',
    categories: [] as string[],
    employmentTypes: [] as string[],
    workArrangement: '',
    location: '',
    datePostedDays: '',
    sortBy: 'newest',
    maxExperience: '',
  });

  // Restore view mode preference from localStorage
  useEffect(() => {
    const storedView = localStorage.getItem('ece_view_mode') as 'grid' | 'table' | null;
    if (storedView) setViewMode(storedView);
  }, []);

  const handleSetViewMode = (mode: 'grid' | 'table') => {
    setViewMode(mode);
    localStorage.setItem('ece_view_mode', mode);
  };

  const fetchJobs = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '16',
        tab: 'all',
        sortBy: filters.sortBy,
      });

      if (filters.search) params.append('search', filters.search);
      if (filters.categories && filters.categories.length > 0) {
        params.append('category', filters.categories.join(','));
      }
      if (filters.employmentTypes && filters.employmentTypes.length > 0) {
        params.append('employmentType', filters.employmentTypes.join(','));
      }
      if (filters.workArrangement) params.append('workArrangement', filters.workArrangement);
      if (filters.location) params.append('location', filters.location);
      if (filters.datePostedDays) params.append('datePostedDays', filters.datePostedDays);
      if (filters.maxExperience !== '') params.append('maxExperience', filters.maxExperience);

      const res = await fetch(`/api/jobs?${params.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch jobs`);
      const data = await res.json();

      if (data.jobs && data.jobs.length > 0) {
        setJobs(data.jobs);
        setStats(data.stats || INITIAL_STATS);
        setTotalPages(data.totalPages || 1);
        setTotalJobs(data.total || data.jobs.length);
      }
    } catch (err: any) {
      console.warn('API fetch warning, using seed state:', err);
    }
  }, [page, filters]);

  useEffect(() => {
    fetchJobs();
    // Auto live refresh polling every 60 seconds
    const interval = setInterval(fetchJobs, 60000);
    return () => clearInterval(interval);
  }, [fetchJobs]);

  const handleTriggerLiveSync = async () => {
    setRefreshingLive(true);
    setSyncToast(null);
    try {
      const res = await fetch('/api/cron/refresh', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setSyncToast(`Discovered ${data.jobsFound || 0} live jobs across 50+ S&P 500 companies (${data.jobsAdded || 0} new added)!`);
        await fetchJobs();
      } else {
        setSyncToast('Live refresh complete.');
      }
    } catch (err) {
      console.error('Live sync error:', err);
    } finally {
      setRefreshingLive(false);
      setTimeout(() => setSyncToast(null), 8000);
    }
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      categories: [],
      employmentTypes: [],
      workArrangement: '',
      location: '',
      datePostedDays: '',
      sortBy: 'newest',
      maxExperience: '',
    });
    setPage(1);
  };

  const handleToggleSave = async (jobId: string, currentSaved: boolean) => {
    try {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === jobId
            ? { ...j, userState: { ...(j.userState || { isHidden: false, status: 'New' }), isSaved: !currentSaved } }
            : j
        )
      );
      await fetch(`/api/jobs/${jobId}/state`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isSaved: !currentSaved }),
      });
      fetchJobs();
    } catch (err) {
      console.error('Failed to toggle save:', err);
    }
  };

  const handleToggleHide = async (jobId: string, currentHidden: boolean) => {
    try {
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      await fetch(`/api/jobs/${jobId}/state`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isHidden: !currentHidden }),
      });
      fetchJobs();
    } catch (err) {
      console.error('Failed to toggle hide:', err);
    }
  };

  const handleUpdateStatus = async (jobId: string, status: string) => {
    try {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === jobId
            ? { ...j, userState: { ...(j.userState || { isSaved: false, isHidden: false }), status } }
            : j
        )
      );
      await fetch(`/api/jobs/${jobId}/state`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      fetchJobs();
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  return (
    <div>
      {/* Header section with Live Sync Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
            Engineering Job Board
            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Live Auto-Sync
            </span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Personalized engineering internships, co-ops, and new-grad opportunities across 50+ S&P 500 companies.
          </p>
        </div>

        <button
          onClick={handleTriggerLiveSync}
          disabled={refreshingLive}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50 shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${refreshingLive ? 'animate-spin' : ''}`} />
          <span>{refreshingLive ? 'Scanning 50+ Companies...' : 'Fetch Fresh Live Jobs'}</span>
        </button>
      </div>

      {/* Sync Notification Toast */}
      {syncToast && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-3 mb-6 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <div className="text-xs font-semibold">{syncToast}</div>
        </div>
      )}

      {/* Summary Statistics */}
      {stats && <StatsCards stats={stats} />}

      {/* Filters and Controls */}
      <FilterBar
        filters={filters}
        setFilters={(f) => {
          setFilters(f);
          setPage(1);
        }}
        viewMode={viewMode}
        setViewMode={handleSetViewMode}
        onReset={handleResetFilters}
      />

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center gap-3 mb-6">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <div className="flex-1 text-xs font-medium">{error}</div>
          <button
            onClick={() => fetchJobs()}
            className="px-3 py-1 bg-rose-500 text-white rounded-lg text-xs font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading state skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass-panel p-5 rounded-xl border border-border h-48 animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-muted" />
                <div className="space-y-2 flex-1">
                  <div className="h-3 bg-muted rounded w-1/3" />
                  <div className="h-4 bg-muted rounded w-2/3" />
                </div>
              </div>
              <div className="h-10 bg-muted rounded mb-4" />
              <div className="h-4 bg-muted rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        /* Empty state */
        <div className="glass-panel p-12 rounded-xl border border-border text-center my-8">
          <Inbox className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-base font-bold text-foreground">No Engineering Jobs Found</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
            No active postings matched your current search filters. Try adjusting your search query or clearing filters.
          </p>
          <button
            onClick={handleResetFilters}
            className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        /* Job List: Card View or Table View */
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {jobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onSelectJob={setSelectedJob}
                  onToggleSave={handleToggleSave}
                  onToggleHide={handleToggleHide}
                  onUpdateStatus={handleUpdateStatus}
                />
              ))}
            </div>
          ) : (
            <JobTable
              jobs={jobs}
              onSelectJob={setSelectedJob}
              onToggleSave={handleToggleSave}
              onToggleHide={handleToggleHide}
              onUpdateStatus={handleUpdateStatus}
            />
          )}

          {/* Pagination Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <span className="text-xs text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{jobs.length}</span> of{' '}
              <span className="font-semibold text-foreground">{totalJobs}</span> postings
            </span>

            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-2 rounded-lg border border-border disabled:opacity-40 hover:bg-muted text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <span className="text-xs font-medium px-2">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-2 rounded-lg border border-border disabled:opacity-40 hover:bg-muted text-xs font-medium flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Side Panel Drawer */}
      <JobDrawer
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
        onToggleSave={handleToggleSave}
        onToggleHide={handleToggleHide}
        onUpdateStatus={handleUpdateStatus}
      />
    </div>
  );
}
