'use client';

import { useState } from 'react';
import { Bookmark, EyeOff, ExternalLink, MapPin, Building2, Calendar, Sparkles, CheckCircle2, DollarSign, Clock, Tag, Award } from 'lucide-react';
import { getCompanyLogoUrl } from '@/lib/jobs/logo';

export interface JobItem {
  id: string;
  externalId?: string;
  company: string;
  companyLogo?: string;
  title: string;
  location: string;
  category: string;
  employmentType: string;
  workArrangement: string;
  description: string;
  qualifications?: string;
  skills: string[];
  graduationYear?: string;
  expYears?: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  source: string;
  applyUrl: string;
  postedAt?: string;
  discoveredAt: string;
  relevanceScore: number;
  isSeed?: boolean;
  userState?: {
    isSaved: boolean;
    isHidden: boolean;
    status: string;
    notes?: string;
    appliedAt?: string;
    interviewAt?: string;
    followUpAt?: string;
    updatedAt?: string;
  } | null;
}

interface JobCardProps {
  job: JobItem;
  onSelectJob: (job: JobItem) => void;
  onToggleSave: (jobId: string, currentSaved: boolean) => void;
  onToggleHide: (jobId: string, currentHidden: boolean) => void;
  onUpdateStatus: (jobId: string, status: string) => void;
}

export function JobCard({ job, onSelectJob, onToggleSave, onToggleHide, onUpdateStatus }: JobCardProps) {
  const [logoError, setLogoError] = useState(false);
  const isSaved = job.userState?.isSaved ?? false;
  const isHidden = job.userState?.isHidden ?? false;
  const currentStatus = job.userState?.status || 'New';

  const logoUrl = !logoError && job.companyLogo ? job.companyLogo : getCompanyLogoUrl(job.company);

  // Calculate early applicant highlight (< 24h)
  const isRecentlyPosted = job.postedAt
    ? (Date.now() - new Date(job.postedAt).getTime()) < 24 * 60 * 60 * 1000
    : false;

  const getRelevanceBadgeColor = (score: number) => {
    if (score >= 90) return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30';
    if (score >= 75) return 'bg-blue-500/10 text-blue-500 border-blue-500/30';
    if (score >= 60) return 'bg-amber-500/10 text-amber-500 border-amber-500/30';
    return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
  };

  const formattedDate = job.postedAt
    ? new Date(job.postedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : 'Recently';

  return (
    <div
      onClick={() => onSelectJob(job)}
      className="glass-panel p-5 rounded-xl border border-border flex flex-col justify-between hover:border-blue-500/40 hover:shadow-xl hover:shadow-blue-500/5 transition-all cursor-pointer group relative"
    >
      <div>
        {/* Top bar: Company Logo & Badges */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-slate-900 border border-border flex items-center justify-center p-1.5 overflow-hidden shrink-0">
              <img
                src={logoUrl}
                alt={job.company}
                onError={() => setLogoError(true)}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                {job.company}
                {job.isSeed && (
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 font-medium">
                    Demo
                  </span>
                )}
              </h4>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-muted-foreground" />
                  {job.location}
                </span>
                <span>•</span>
                <span className="font-medium text-foreground">{job.workArrangement}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Relevance Score Gauge */}
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${getRelevanceBadgeColor(
                job.relevanceScore
              )}`}
              title="ECE Relevance Match Score"
            >
              {job.relevanceScore}% Match
            </span>

            {/* Early Applicant Badge */}
            {isRecentlyPosted && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Recently Posted
              </span>
            )}
          </div>
        </div>

        {/* Job Title */}
        <h3 className="text-base font-bold text-foreground group-hover:text-blue-500 transition-colors mb-2 line-clamp-2">
          {job.title}
        </h3>

        {/* Badges: Category & Employment Type */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          <span className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-blue-500/10 text-blue-500 border border-blue-500/20">
            {job.category}
          </span>
          <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
            {job.employmentType}
          </span>

          {job.salaryMin && (
            <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center gap-1">
              <DollarSign className="w-3 h-3" />
              {job.salaryMin} - {job.salaryMax} {job.salaryCurrency}
            </span>
          )}

          {job.graduationYear && (
            <span
              title={`This job targets the ${job.graduationYear} graduating class`}
              className="px-2 py-0.5 rounded-md text-xs font-medium bg-amber-500/10 text-amber-500 border border-amber-500/20"
            >
              Hiring Class {job.graduationYear}
            </span>
          )}
        </div>

        {/* Extracted Skill Tags */}
        {job.skills && job.skills.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {job.skills.slice(0, 5).map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 rounded text-[11px] font-mono bg-muted text-muted-foreground border border-border/50"
              >
                {skill}
              </span>
            ))}
            {job.skills.length > 5 && (
              <span className="px-1.5 py-0.5 text-[10px] text-muted-foreground">
                +{job.skills.length - 5} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer bar */}
      <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-2 mt-auto">
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            Posted {formattedDate}
          </span>
          <span>•</span>
          <span className="capitalize">{job.source}</span>
        </div>

        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => onToggleSave(job.id, isSaved)}
            className={`p-1.5 rounded-lg border transition-colors ${
              isSaved
                ? 'bg-rose-500/10 text-rose-500 border-rose-500/30'
                : 'text-muted-foreground border-border hover:text-foreground hover:bg-muted'
            }`}
            title={isSaved ? 'Unsave Job' : 'Save Job'}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-rose-500' : ''}`} />
          </button>

          <button
            onClick={() => onToggleHide(job.id, isHidden)}
            className="p-1.5 rounded-lg border text-muted-foreground border-border hover:text-foreground hover:bg-muted transition-colors"
            title="Hide Job"
          >
            <EyeOff className="w-4 h-4" />
          </button>

          <a
            href={job.applyUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onUpdateStatus(job.id, 'Applied')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-sm transition-colors ml-1"
          >
            <span>Apply</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
