'use client';

import { useState, useEffect, useCallback } from 'react';
import { Bookmark, Inbox } from 'lucide-react';
import { JobCard, JobItem } from '@/components/JobCard';
import { JobDrawer } from '@/components/JobDrawer';

export default function SavedJobsPage() {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<JobItem | null>(null);

  const fetchSavedJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/jobs?tab=saved&limit=50');
      if (res.ok) {
        const data = await res.json();
        setJobs(data.jobs || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSavedJobs();
  }, [fetchSavedJobs]);

  const handleToggleSave = async (jobId: string, currentSaved: boolean) => {
    await fetch(`/api/jobs/${jobId}/state`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isSaved: !currentSaved }),
    });
    fetchSavedJobs();
  };

  const handleToggleHide = async (jobId: string, currentHidden: boolean) => {
    await fetch(`/api/jobs/${jobId}/state`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isHidden: !currentHidden }),
    });
    fetchSavedJobs();
  };

  const handleUpdateStatus = async (jobId: string, status: string) => {
    await fetch(`/api/jobs/${jobId}/state`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchSavedJobs();
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight flex items-center gap-2.5">
          <Bookmark className="w-7 h-7 text-rose-500 fill-rose-500/20" />
          Saved Jobs
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Your bookmarked engineering postings for quick access.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="glass-panel p-5 rounded-xl border border-border h-48 animate-pulse" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="glass-panel p-12 rounded-xl border border-border text-center my-6">
          <Inbox className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-base font-bold text-foreground">No Saved Jobs Yet</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
            Click the bookmark icon on any job card to save it here for later review.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
      )}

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
