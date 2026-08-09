'use client';

import { useState, useEffect, useCallback } from 'react';
import { EyeOff, RotateCcw, Inbox } from 'lucide-react';
import { JobItem } from '@/components/JobCard';

export default function HiddenJobsPage() {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHiddenJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/jobs?tab=hidden&limit=50');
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
    fetchHiddenJobs();
  }, [fetchHiddenJobs]);

  const handleRestore = async (jobId: string) => {
    await fetch(`/api/jobs/${jobId}/state`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isHidden: false }),
    });
    fetchHiddenJobs();
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight flex items-center gap-2.5">
          <EyeOff className="w-7 h-7 text-muted-foreground" />
          Hidden Jobs
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Positions you have hidden from your main feed. Click Restore to move them back.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="glass-panel p-4 rounded-xl border border-border h-16 animate-pulse" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="glass-panel p-12 rounded-xl border border-border text-center my-6">
          <Inbox className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-base font-bold text-foreground">No Hidden Jobs</h3>
          <p className="text-xs text-muted-foreground mt-1">You haven&apos;t hidden any job postings.</p>
        </div>
      ) : (
        <div className="glass-panel rounded-xl border border-border divide-y divide-border/60 overflow-hidden">
          {jobs.map((job) => (
            <div key={job.id} className="p-4 flex items-center justify-between gap-4 hover:bg-muted/30">
              <div>
                <h4 className="text-sm font-bold text-foreground">{job.title}</h4>
                <p className="text-xs text-muted-foreground">
                  {job.company} • {job.location} • {job.category}
                </p>
              </div>
              <button
                onClick={() => handleRestore(job.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/10 text-blue-500 border border-blue-500/30 text-xs font-semibold hover:bg-blue-600 hover:text-white transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restore Job
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
