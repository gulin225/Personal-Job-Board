'use client';

import { JobItem } from './JobCard';
import { ExternalLink, Bookmark, EyeOff, Sparkles } from 'lucide-react';
import { getCompanyLogoUrl } from '@/lib/jobs/logo';
import { useState } from 'react';

interface JobTableProps {
  jobs: JobItem[];
  onSelectJob: (job: JobItem) => void;
  onToggleSave: (jobId: string, currentSaved: boolean) => void;
  onToggleHide: (jobId: string, currentHidden: boolean) => void;
  onUpdateStatus: (jobId: string, status: string) => void;
}

export function JobTable({ jobs, onSelectJob, onToggleSave, onToggleHide, onUpdateStatus }: JobTableProps) {
  const [logoErrors, setLogoErrors] = useState<Record<string, boolean>>({});

  return (
    <div className="glass-panel rounded-xl border border-border overflow-hidden mb-6 shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-muted/50 border-b border-border text-muted-foreground font-semibold uppercase tracking-wider text-[11px]">
              <th className="py-3 px-4">Company</th>
              <th className="py-3 px-4">Position Title</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Location & Type</th>
              <th className="py-3 px-4">Posted / Discovered</th>
              <th className="py-3 px-4 text-center">Match</th>
              <th className="py-3 px-4 text-center">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {jobs.map((job) => {
              const isSaved = job.userState?.isSaved ?? false;
              const status = job.userState?.status || 'New';
              const freshnessDate = job.postedAt || job.discoveredAt;
              const isRecent = (Date.now() - new Date(freshnessDate).getTime()) < 24 * 60 * 60 * 1000;

              const formattedPosted = new Date(freshnessDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

              const logoUrl = !logoErrors[job.id] && job.companyLogo ? job.companyLogo : getCompanyLogoUrl(job.company);

              return (
                <tr
                  key={job.id}
                  onClick={() => onSelectJob(job)}
                  className="hover:bg-muted/40 transition-colors cursor-pointer group"
                >
                  {/* Company */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-md bg-slate-900 border border-border flex items-center justify-center overflow-hidden shrink-0">
                        <img
                          src={logoUrl}
                          alt={job.company}
                          onError={() => setLogoErrors((prev) => ({ ...prev, [job.id]: true }))}
                          className="w-full h-full object-contain p-0.5"
                        />
                      </div>
                      <span className="font-semibold text-foreground group-hover:text-blue-500 transition-colors">
                        {job.company}
                      </span>
                    </div>
                  </td>

                  {/* Title */}
                  <td className="py-3 px-4">
                    <div className="font-medium text-foreground max-w-xs line-clamp-1">
                      {job.title}
                    </div>
                    {isRecent && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-500 font-semibold">
                        <Sparkles className="w-2.5 h-2.5" /> Recently {job.postedAt ? 'Posted' : 'Discovered'}
                      </span>
                    )}
                  </td>

                  {/* Category */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-blue-500/10 text-blue-500 border border-blue-500/20">
                      {job.category}
                    </span>
                  </td>

                  {/* Location & Employment Type */}
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="text-foreground font-medium">{job.location}</div>
                    <div className="text-[11px] text-muted-foreground">{job.employmentType} • {job.workArrangement}</div>
                  </td>

                  {/* Posted */}
                  <td className="py-3 px-4 whitespace-nowrap text-muted-foreground">
                    <span className="block">{formattedPosted}</span>
                    <span className="text-[10px] text-muted-foreground">{job.postedAt ? 'posted' : 'discovered'}</span>
                  </td>

                  {/* Relevance Score Match */}
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                        job.relevanceScore >= 90
                          ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                          : job.relevanceScore >= 75
                          ? 'bg-blue-500/10 text-blue-500 border-blue-500/30'
                          : 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                      }`}
                    >
                      {job.relevanceScore}%
                    </span>
                  </td>

                  {/* Personal Workflow Status */}
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    <select
                      value={status}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => onUpdateStatus(job.id, e.target.value)}
                      className="bg-background border border-border rounded px-2 py-1 text-[11px] font-medium text-foreground cursor-pointer"
                    >
                      <option value="New">New</option>
                      <option value="Interested">Interested</option>
                      <option value="Saved">Saved</option>
                      <option value="Applied">Applied</option>
                      <option value="Interview">Interview</option>
                      <option value="Offer">Offer</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Not Interested">Not Interested</option>
                    </select>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onToggleSave(job.id, isSaved)}
                        className={`p-1.5 rounded border transition-colors ${
                          isSaved
                            ? 'bg-rose-500/10 text-rose-500 border-rose-500/30'
                            : 'text-muted-foreground border-border hover:text-foreground'
                        }`}
                        title={isSaved ? 'Unsave' : 'Save'}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-rose-500' : ''}`} />
                      </button>

                      <button
                        onClick={() => onToggleHide(job.id, false)}
                        className="p-1.5 rounded border text-muted-foreground border-border hover:text-foreground"
                        title="Hide"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                      </button>

                      <a
                        href={job.applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => onUpdateStatus(job.id, 'Applied')}
                        className="p-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium shadow-sm transition-colors ml-1 inline-flex items-center gap-1 text-[11px]"
                      >
                        <span>Apply</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
