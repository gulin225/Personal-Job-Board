'use client';

import { useState } from 'react';
import { Settings, Save, Check, Sliders, Shield, Tag } from 'lucide-react';
import { CATEGORIES } from '@/lib/jobs/relevance';

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [preferences, setPreferences] = useState({
    categories: ['Electrical Engineering', 'Computer Engineering', 'Embedded Systems', 'FPGA', 'Software Engineering'],
    employmentTypes: ['Internship', 'Co-op', 'New Grad'],
    preferredLocations: 'United States, Texas, California',
    remoteOnly: false,
    graduationYear: '2026',
    includeKeywords: 'Verilog, FPGA, C++, Embedded, RTL, ASIC, Microcontrollers',
    excludeKeywords: 'Senior, Manager, Director, 8+ years',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('ece_job_preferences', JSON.stringify(preferences));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const toggleCategory = (cat: string) => {
    setPreferences((prev) => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter((c) => c !== cat)
        : [...prev.categories, cat],
    }));
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight flex items-center gap-2.5">
          <Settings className="w-7 h-7 text-blue-500" />
          Personal Job Preferences & Keywords
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Customize your target categories, graduation year, experience filters, and keyword boosters.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Target Categories */}
        <div className="glass-panel p-5 rounded-xl border border-border">
          <h3 className="text-sm font-bold text-foreground mb-1 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-blue-500" />
            Target Engineering Disciplines
          </h3>
          <p className="text-xs text-muted-foreground mb-4">
            Select the categories that match your major and interest.
          </p>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const isSelected = preferences.categories.includes(cat);
              return (
                <button
                  type="button"
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-background text-muted-foreground border-border hover:border-foreground/30'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Student Graduation & Experience Level */}
        <div className="glass-panel p-5 rounded-xl border border-border space-y-4">
          <h3 className="text-sm font-bold text-foreground mb-1 flex items-center gap-2">
            <Shield className="w-4 h-4 text-purple-500" />
            Graduation & Location Settings
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1">
                Graduation Year
              </label>
              <select
                value={preferences.graduationYear}
                onChange={(e) => setPreferences({ ...preferences, graduationYear: e.target.value })}
                className="w-full bg-background border border-border rounded-lg p-2.5 text-xs text-foreground"
              >
                <option value="2025">2025</option>
                <option value="2026">2026</option>
                <option value="2027">2027</option>
                <option value="2028">2028</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1">
                Preferred Locations (comma separated)
              </label>
              <input
                type="text"
                value={preferences.preferredLocations}
                onChange={(e) => setPreferences({ ...preferences, preferredLocations: e.target.value })}
                className="w-full bg-background border border-border rounded-lg p-2.5 text-xs text-foreground"
              />
            </div>
          </div>
        </div>

        {/* Keyword Boosting */}
        <div className="glass-panel p-5 rounded-xl border border-border space-y-4">
          <h3 className="text-sm font-bold text-foreground mb-1 flex items-center gap-2">
            <Tag className="w-4 h-4 text-emerald-500" />
            Include & Exclude Keywords
          </h3>

          <div>
            <label className="text-xs font-semibold text-muted-foreground block mb-1">
              Include / Priority Skill Keywords
            </label>
            <input
              type="text"
              value={preferences.includeKeywords}
              onChange={(e) => setPreferences({ ...preferences, includeKeywords: e.target.value })}
              className="w-full bg-background border border-border rounded-lg p-2.5 text-xs text-foreground"
              placeholder="Verilog, FPGA, C++, Embedded C, Microcontrollers"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground block mb-1">
              Exclude Keywords (Deprioritize / Penalty)
            </label>
            <input
              type="text"
              value={preferences.excludeKeywords}
              onChange={(e) => setPreferences({ ...preferences, excludeKeywords: e.target.value })}
              className="w-full bg-background border border-border rounded-lg p-2.5 text-xs text-foreground"
              placeholder="Senior, Manager, Director, 8+ years"
            />
          </div>
        </div>

        <button
          type="submit"
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-500/20 transition-all cursor-pointer"
        >
          {saved ? <Check className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
          <span>{saved ? 'Preferences Saved!' : 'Save Job Preferences'}</span>
        </button>
      </form>
    </div>
  );
}
