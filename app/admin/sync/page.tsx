'use client';

import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, CheckCircle2, AlertTriangle, Clock, Play, Server } from 'lucide-react';

export default function SyncAdminPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(false);
  const [triggerResult, setTriggerResult] = useState<any>(null);

  const fetchSyncStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/sync');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSyncStatus();
  }, [fetchSyncStatus]);

  const handleManualRefresh = async () => {
    setTriggering(true);
    setTriggerResult(null);
    try {
      const res = await fetch('/api/cron/refresh', { method: 'POST' });
      const json = await res.json();
      setTriggerResult(json);
      fetchSyncStatus();
    } catch (err: any) {
      setTriggerResult({ error: err.message });
    } finally {
      setTriggering(false);
    }
  };

  const formattedSuccessful = data?.lastSuccessful
    ? new Date(data.lastSuccessful).toLocaleString()
    : 'Never';

  const formattedAttempted = data?.lastAttempted
    ? new Date(data.lastAttempted).toLocaleString()
    : 'Never';

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight flex items-center gap-2.5">
            <RefreshCw className="w-7 h-7 text-blue-500" />
            Automatic Refresh & Sync Health
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor crawler ingestion status, provider logs, rate limits, and run manual job updates.
          </p>
        </div>

        <button
          disabled={triggering}
          onClick={handleManualRefresh}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-500/20 disabled:opacity-50 transition-all cursor-pointer"
        >
          <Play className={`w-4 h-4 ${triggering ? 'animate-spin' : ''}`} />
          <span>{triggering ? 'Refreshing Jobs...' : 'Trigger Manual Refresh Now'}</span>
        </button>
      </div>

      {/* Manual Refresh Result Banner */}
      {triggerResult && (
        <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 mb-6 text-xs space-y-1">
          <div className="font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Sync Completed Successfully!
          </div>
          <div>Jobs Found: {triggerResult.jobsFound} | New Jobs Added: {triggerResult.jobsAdded}</div>
          {triggerResult.errors?.length > 0 && (
            <div className="text-amber-400">Warnings: {triggerResult.errors.join(', ')}</div>
          )}
        </div>
      )}

      {/* Status Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="glass-panel p-4 rounded-xl border border-border">
          <span className="text-xs text-muted-foreground font-medium block">Last Successful Refresh</span>
          <span className="text-sm font-bold text-foreground mt-1 block">{formattedSuccessful}</span>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-border">
          <span className="text-xs text-muted-foreground font-medium block">Last Attempted Refresh</span>
          <span className="text-sm font-bold text-foreground mt-1 block">{formattedAttempted}</span>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-border">
          <span className="text-xs text-muted-foreground font-medium block">Vercel Cron Schedule</span>
          <span className="text-sm font-bold text-emerald-500 mt-1 block">Every 6 Hours (0 */6 * * *)</span>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-border">
          <span className="text-xs text-muted-foreground font-medium block">Monitored Companies</span>
          <span className="text-sm font-bold text-blue-500 mt-1 block">
            {data?.watchlist?.length || 0} Companies
          </span>
        </div>
      </div>

      {/* Watchlist & Provider Health */}
      <div className="mb-8">
        <h3 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
          <Server className="w-5 h-5 text-blue-500" />
          Active Watchlist Companies & Providers
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {data?.watchlist?.map((item: any) => (
            <div key={item.companySlug} className="glass-panel p-3 rounded-lg border border-border text-xs">
              <div className="font-bold text-foreground">{item.companyName}</div>
              <div className="text-[11px] text-muted-foreground capitalize mt-0.5">
                Provider: <span className="font-mono text-blue-400">{item.atsProvider}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Refresh Activity History */}
      <div>
        <h3 className="text-lg font-bold text-foreground mb-3">Recent Sync Runs</h3>
        {loading ? (
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="glass-panel h-16 rounded-xl border border-border animate-pulse" />
            ))}
          </div>
        ) : !data?.runs || data.runs.length === 0 ? (
          <div className="glass-panel p-8 text-center text-xs text-muted-foreground rounded-xl border border-border">
            No refresh runs recorded yet. Click &quot;Trigger Manual Refresh Now&quot; above to run your first job discovery sync.
          </div>
        ) : (
          <div className="glass-panel rounded-xl border border-border overflow-hidden divide-y divide-border/60">
            {data.runs.map((run: any) => (
              <div key={run.id} className="p-4 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                      run.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                    }`}>
                      {run.status}
                    </span>
                    <span className="font-semibold text-foreground">
                      {new Date(run.startedAt).toLocaleString()}
                    </span>
                  </div>
                  {run.errors && (
                    <p className="text-[11px] text-rose-400 mt-1 line-clamp-1">Errors: {run.errors}</p>
                  )}
                </div>

                <div className="flex items-center gap-4 text-muted-foreground">
                  <span>Found: <strong className="text-foreground">{run.jobsFound}</strong></span>
                  <span>Added: <strong className="text-emerald-500">{run.jobsAdded}</strong></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
