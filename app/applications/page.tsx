'use client';

import { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, Calendar, Clock, ExternalLink, Plus, Filter, AlertCircle, Trash2 } from 'lucide-react';
import { JobDrawer } from '@/components/JobDrawer';
import { JobItem } from '@/components/JobCard';

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<JobItem[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedJob, setSelectedJob] = useState<JobItem | null>(null);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/applications?status=${statusFilter}`);
      if (res.ok) {
        const data = await res.json();
        setApplications(data.applications || []);
        setStats(data.stats);
      }
    } catch (err) {
      console.error('Failed to fetch applications:', err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleUpdateStatus = async (jobId: string, newStatus: string) => {
    try {
      await fetch(`/api/jobs/${jobId}/state`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      fetchApplications();
    } catch (err) {
      console.error(err);
    }
  };

  const statusColors: Record<string, string> = {
    Applied: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    Interview: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    Offer: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    Rejected: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight flex items-center gap-2.5">
          <CheckCircle2 className="w-7 h-7 text-blue-500" />
          Application Tracker
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Track submitted engineering job applications, interviews, follow-ups, and offer status.
        </p>
      </div>

      {/* Stats Summary */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
          <div className="glass-panel p-4 rounded-xl border border-border">
            <span className="text-xs text-muted-foreground font-medium block">Total Tracked</span>
            <span className="text-xl font-bold text-foreground">{stats.total}</span>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-blue-500/20 bg-blue-500/5">
            <span className="text-xs text-blue-400 font-medium block">Applied</span>
            <span className="text-xl font-bold text-blue-500">{stats.applied}</span>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-amber-500/20 bg-amber-500/5">
            <span className="text-xs text-amber-400 font-medium block">Interviewing</span>
            <span className="text-xl font-bold text-amber-500">{stats.interview}</span>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5">
            <span className="text-xs text-emerald-400 font-medium block">Offers</span>
            <span className="text-xl font-bold text-emerald-500">{stats.offer}</span>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-rose-500/20 bg-rose-500/5">
            <span className="text-xs text-rose-400 font-medium block">Rejected</span>
            <span className="text-xl font-bold text-rose-500">{stats.rejected}</span>
          </div>
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 mb-6 border-b border-border pb-3">
        {['All', 'Applied', 'Interview', 'Offer', 'Rejected'].map((st) => {
          const isActive = statusFilter === st;
          return (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              {st}
            </button>
          );
        })}
      </div>

      {/* Applications List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="glass-panel p-4 rounded-xl border border-border animate-pulse h-20" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="glass-panel p-12 rounded-xl border border-border text-center my-6">
          <CheckCircle2 className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-base font-bold text-foreground">No Applications Logged</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
            When you click &quot;Apply&quot; or update a job status to Applied/Interview/Offer, it will automatically show up here.
          </p>
        </div>
      ) : (
        <div className="glass-panel rounded-xl border border-border overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-muted/50 border-b border-border text-muted-foreground font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Job Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Applied Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {applications.map((job) => {
                  const status = job.userState?.status || 'Applied';
                  const appliedDate = job.userState?.appliedAt || job.userState?.updatedAt;
                  const formattedDate = appliedDate
                    ? new Date(appliedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                    : 'Recently';

                  return (
                    <tr
                      key={job.id}
                      onClick={() => setSelectedJob(job)}
                      className="hover:bg-muted/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 font-semibold text-foreground">{job.company}</td>
                      <td className="py-3 px-4 font-medium text-foreground">{job.title}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-blue-500/10 text-blue-500 border border-blue-500/20">
                          {job.category}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={status}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleUpdateStatus(job.id, e.target.value)}
                          className={`border rounded px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                            statusColors[status] || 'bg-muted text-muted-foreground border-border'
                          }`}
                        >
                          <option value="Applied">Applied</option>
                          <option value="Interview">Interview</option>
                          <option value="Offer">Offer</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">{formattedDate}</td>
                      <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <a
                          href={job.applyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded bg-muted hover:bg-muted/80 text-foreground inline-flex items-center gap-1 text-xs font-medium border border-border"
                        >
                          <span>View Job</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <JobDrawer
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
        onToggleSave={() => {}}
        onToggleHide={() => {}}
        onUpdateStatus={handleUpdateStatus}
      />
    </div>
  );
}
