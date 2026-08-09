'use client';

import { useState, useRef } from 'react';
import { Settings, Save, Check, Sliders, Shield, Tag, FileText, Upload, Sparkles, CheckCircle2 } from 'lucide-react';
import { CATEGORIES } from '@/lib/jobs/relevance';
import { parseResumeText, ParsedResume } from '@/lib/jobs/resumeParser';

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [resumeParsedData, setResumeParsedData] = useState<ParsedResume | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [preferences, setPreferences] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('ece_job_preferences');
      if (stored) {
        try { return JSON.parse(stored); } catch (e) {}
      }
    }
    return {
      categories: ['Electrical Engineering', 'Computer Engineering', 'Embedded Systems', 'FPGA', 'Software Engineering'],
      employmentTypes: ['Internship', 'Co-op', 'New Grad'],
      preferredLocations: 'United States, Texas, California',
      remoteOnly: false,
      graduationYear: '2029',
      includeKeywords: 'Verilog, FPGA, C++, Embedded, RTL, ASIC, Microcontrollers',
      excludeKeywords: 'Senior, Manager, Director, 8+ years',
      resumeText: '',
      degree: 'Electrical Engineering',
    };
  });

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    localStorage.setItem('ece_job_preferences', JSON.stringify(preferences));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setParsing(true);
    try {
      const text = await file.text();
      const parsed = parseResumeText(text);

      setResumeParsedData(parsed);

      const updatedPrefs = {
        ...preferences,
        includeKeywords: parsed.extractedSkills.join(', '),
        graduationYear: parsed.gradYear || preferences.graduationYear || '2029',
        categories: parsed.detectedCategories.length > 0 ? parsed.detectedCategories : preferences.categories,
        employmentTypes: parsed.detectedRoles.length > 0 ? parsed.detectedRoles : preferences.employmentTypes,
        degree: parsed.degree || preferences.degree,
        resumeText: text.slice(0, 5000),
      };

      setPreferences(updatedPrefs);
      localStorage.setItem('ece_job_preferences', JSON.stringify(updatedPrefs));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error('Resume parsing error:', err);
    } finally {
      setParsing(false);
    }
  };

  const toggleCategory = (cat: string) => {
    setPreferences((prev: any) => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter((c: string) => c !== cat)
        : [...prev.categories, cat],
    }));
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight flex items-center gap-2.5">
          <Settings className="w-7 h-7 text-blue-500" />
          Resume Parser & Personal Preferences
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Upload your resume to automatically extract skills, graduation year (e.g. 2029), and calculate 100% personalized job match scores.
        </p>
      </div>

      {/* Resume Upload Dropzone */}
      <div className="glass-panel p-6 rounded-xl border border-blue-500/30 bg-gradient-to-br from-blue-500/5 via-transparent to-purple-500/5 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-500 shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                Upload Resume / CV
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Auto-Skill Parser
                </span>
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Supports PDF, DOCX, TXT, or Markdown. Automatically extracts Verilog, FPGA, C++, Embedded, RTOS, PCB, and graduation year.
              </p>
            </div>
          </div>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".pdf,.docx,.txt,.md"
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={parsing}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-500/20 transition-all cursor-pointer shrink-0 disabled:opacity-50"
          >
            <Upload className={`w-4 h-4 ${parsing ? 'animate-bounce' : ''}`} />
            <span>{parsing ? 'Extracting Skills...' : 'Upload & Parse Resume'}</span>
          </button>
        </div>

        {/* Parsed Resume Extracted Banner */}
        {resumeParsedData && (
          <div className="mt-4 pt-4 border-t border-border/60 animate-in fade-in">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 mb-2">
              <CheckCircle2 className="w-4 h-4" />
              Successfully Extracted {resumeParsedData.extractedSkills.length} Technical Skills from Resume!
            </div>
            <div className="flex flex-wrap gap-1.5">
              {resumeParsedData.extractedSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2 py-0.5 rounded text-[11px] font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Target Categories */}
        <div className="glass-panel p-5 rounded-xl border border-border">
          <h3 className="text-sm font-bold text-foreground mb-1 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-blue-500" />
            Target Engineering Disciplines
          </h3>
          <p className="text-xs text-muted-foreground mb-4">
            Select the categories that match your major and career goals.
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
                Expected Graduation Year
              </label>
              <select
                value={preferences.graduationYear}
                onChange={(e) => setPreferences({ ...preferences, graduationYear: e.target.value })}
                className="w-full bg-background border border-border rounded-lg p-2.5 text-xs text-foreground cursor-pointer"
              >
                <option value="2024">2024</option>
                <option value="2025">2025</option>
                <option value="2026">2026</option>
                <option value="2027">2027</option>
                <option value="2028">2028</option>
                <option value="2029">2029</option>
                <option value="2030">2030+</option>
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
            Include & Exclude Keywords (Auto-Populated from Resume)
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
          <span>{saved ? 'Preferences & Resume Saved!' : 'Save Job Preferences'}</span>
        </button>
      </form>
    </div>
  );
}
