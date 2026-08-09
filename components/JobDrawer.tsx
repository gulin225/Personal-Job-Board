'use client';

import { useEffect } from 'react';
import { JobItem } from './JobCard';
import { X, ExternalLink, Bookmark, EyeOff, MapPin, Sparkles, DollarSign, Award, GraduationCap } from 'lucide-react';
import { getCompanyLogoUrl } from '@/lib/jobs/logo';

interface JobDrawerProps {
  job: JobItem | null;
  onClose: () => void;
  onToggleSave: (jobId: string, currentSaved: boolean) => void;
  onToggleHide: (jobId: string, currentHidden: boolean) => void;
  onUpdateStatus: (jobId: string, status: string) => void;
}

export function JobDrawer({ job, onClose, onToggleSave, onToggleHide, onUpdateStatus }: JobDrawerProps) {
  useEffect(() => {
    if (!job) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [job, onClose]);

  if (!job) return null;

  const isSaved = job.userState?.isSaved ?? false;
  const isHidden = job.userState?.isHidden ?? false;
  const currentStatus = job.userState?.status || 'New';

  const logoUrl = job.companyLogo || getCompanyLogoUrl(job.company);

  const freshnessDate = job.postedAt || job.discoveredAt;
  const isRecent = (Date.now() - new Date(freshnessDate).getTime()) < 24 * 60 * 60 * 1000;

  const formattedPosted = new Date(freshnessDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  const formattedDiscovered = new Date(job.discoveredAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-200" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-drawer-title"
        className="w-full max-w-2xl bg-card text-card-foreground h-full overflow-y-auto border-l border-border p-6 shadow-2xl flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          {/* Header Controls */}
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-border mb-6">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/10 text-blue-500 border border-blue-500/30">
                {job.relevanceScore}% ECE Match
              </span>

              {isRecent && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Recently {job.postedAt ? 'Posted' : 'Discovered'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                aria-label={isSaved ? 'Unsave job' : 'Save job'}
                onClick={() => onToggleSave(job.id, isSaved)}
                className={`p-2 rounded-lg border transition-colors ${
                  isSaved
                    ? 'bg-rose-500/10 text-rose-500 border-rose-500/30'
                    : 'text-muted-foreground border-border hover:text-foreground hover:bg-muted'
                }`}
                title={isSaved ? 'Unsave' : 'Save'}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-rose-500' : ''}`} />
              </button>

              <button
                aria-label="Hide job"
                onClick={() => {
                  onToggleHide(job.id, isHidden);
                  onClose();
                }}
                className="p-2 rounded-lg border text-muted-foreground border-border hover:text-foreground hover:bg-muted transition-colors"
                title="Hide Job"
              >
                <EyeOff className="w-4 h-4" />
              </button>

              <button
                aria-label="Close job details"
                onClick={onClose}
                className="p-2 rounded-lg border text-muted-foreground border-border hover:text-foreground hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Company & Title */}
          <div className="flex items-start gap-4 mb-6">
            <div className="w-14 h-14 rounded-xl bg-slate-900 border border-border flex items-center justify-center p-2 overflow-hidden shrink-0 shadow-sm">
              <img src={logoUrl} alt={job.company} className="w-full h-full object-contain" />
            </div>

            <div>
              <h2 id="job-drawer-title" className="text-xl font-bold text-foreground mb-1">{job.title}</h2>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{job.company}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                  {job.location} ({job.workArrangement})
                </span>
              </div>
            </div>
          </div>

          {/* Key Attributes Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-muted/40 border border-border mb-6">
            <div>
              <span className="text-[11px] text-muted-foreground font-medium block">Category</span>
              <span className="text-xs font-semibold text-foreground">{job.category}</span>
            </div>
            <div>
              <span className="text-[11px] text-muted-foreground font-medium block">Employment Type</span>
              <span className="text-xs font-semibold text-foreground">{job.employmentType}</span>
            </div>
            <div>
              <span className="text-[11px] text-muted-foreground font-medium block">{job.postedAt ? 'Date Posted' : 'Date Discovered'}</span>
              <span className="text-xs font-semibold text-foreground">{formattedPosted}</span>
            </div>
            <div>
              <span className="text-[11px] text-muted-foreground font-medium block">Source</span>
              <span className="text-xs font-semibold text-foreground capitalize">{job.source}</span>
            </div>
          </div>

          {/* Salary & Requirements */}
          {(job.salaryMin || job.graduationYear || job.expYears) && (
            <div className="flex flex-wrap gap-2 mb-6">
              {job.salaryMin && (
                <div className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-semibold flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4" />
                  Salary: ${job.salaryMin} - ${job.salaryMax} {job.salaryCurrency}
                </div>
              )}

              {job.graduationYear && (
                <div
                  title="This is the graduating class the job targets — not your personal graduation year"
                  className="px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/20 text-xs font-semibold flex items-center gap-1.5"
                >
                  <GraduationCap className="w-4 h-4" />
                  Hiring Class: {job.graduationYear}
                </div>
              )}


              {job.expYears && (
                <div className="px-3 py-1.5 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs font-semibold flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  Experience: {job.expYears}
                </div>
              )}
            </div>
          )}

          {/* Extracted Skills */}
          {job.skills && job.skills.length > 0 && (
            <div className="mb-6">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Extracted Skills & Technologies
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {job.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-md text-xs font-mono bg-blue-500/10 text-blue-500 border border-blue-500/20"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Workflow Status Selector */}
          <div className="p-4 rounded-xl border border-border bg-card mb-6">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">
              Personal Workflow Status
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[
                'New',
                'Interested',
                'Saved',
                'Applied',
                'Interview',
                'Offer',
                'Rejected',
                'Not Interested',
              ].map((st) => {
                const isCurrent = currentStatus === st;
                return (
                  <button
                    key={st}
                    onClick={() => onUpdateStatus(job.id, st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      isCurrent
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-background text-muted-foreground border-border hover:border-foreground/30'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description */}
          <div className="mb-8">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Full Job Description
            </h4>
            <div className="text-xs text-foreground leading-relaxed whitespace-pre-line bg-muted/20 p-4 rounded-xl border border-border">
              {job.description}
            </div>
          </div>
        </div>

        {/* Footer Apply Button */}
        <div className="pt-4 border-t border-border mt-auto flex items-center justify-between gap-4">
          <div className="text-[11px] text-muted-foreground">
            Discovered {formattedDiscovered}
          </div>

          <a
            href={job.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onUpdateStatus(job.id, 'Applied')}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold shadow-lg shadow-blue-500/25 transition-all"
          >
            <span>Apply on Company Website</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
