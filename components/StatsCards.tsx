'use client';

import { Briefcase, Calendar, Sparkles, GraduationCap, Bookmark, CheckCircle2, TrendingUp } from 'lucide-react';

interface StatsProps {
  stats: {
    totalActive: number;
    addedToday: number;
    addedThisWeek: number;
    internships: number;
    newGrad: number;
    saved: number;
    applied: number;
  };
}

export function StatsCards({ stats }: StatsProps) {
  const cards = [
    {
      title: 'Total Active Jobs',
      value: stats?.totalActive || 0,
      icon: Briefcase,
      color: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
      change: 'Discovering daily',
    },
    {
      title: 'Added Today',
      value: stats?.addedToday || 0,
      icon: Sparkles,
      color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      change: 'Fresh postings',
    },
    {
      title: 'Added This Week',
      value: stats?.addedThisWeek || 0,
      icon: TrendingUp,
      color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
      change: 'Last 7 days',
    },
    {
      title: 'Internships & Co-ops',
      value: stats?.internships || 0,
      icon: Calendar,
      color: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
      change: 'Summer & Fall',
    },
    {
      title: 'New-Grad Roles',
      value: stats?.newGrad || 0,
      icon: GraduationCap,
      color: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
      change: 'Entry level (0-2 yrs)',
    },
    {
      title: 'Saved Jobs',
      value: stats?.saved || 0,
      icon: Bookmark,
      color: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
      change: 'Bookmarked',
    },
    {
      title: 'Applications',
      value: stats?.applied || 0,
      icon: CheckCircle2,
      color: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20',
      change: 'Submitted',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 mb-6">
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <div
            key={i}
            className="glass-panel p-3.5 rounded-xl border border-border flex flex-col justify-between transition-all hover:border-blue-500/40 hover:shadow-lg hover:shadow-blue-500/5"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-medium text-muted-foreground line-clamp-1">{card.title}</span>
              <div className={`p-1.5 rounded-lg border ${card.color}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
            </div>
            <div>
              <div className="text-xl font-bold tracking-tight text-foreground">{card.value}</div>
              <span className="text-[10px] text-muted-foreground font-medium">{card.change}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
