'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  Presentation,
  FileSpreadsheet,
  FileText,
  Sparkles,
  Download,
  Building2,
  Coins,
  LogOut,
  Upload,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

type ToolTab = 'ppt' | 'excel' | 'docs';

interface UserProfile {
  id: string;
  full_name: string;
  company_name: string;
  user_role: string;
  credits: number;
}

export default function OfrinDashboard() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const [activeTab, setActiveTab] = useState<ToolTab>('ppt');
  const [generating, setGenerating] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [pptTopic, setPptTopic] = useState('');
  const [pptSlides, setPptSlides] = useState(6);
  const [pptTheme, setPptTheme] = useState('startup_bharat');

  const [excelPrompt, setExcelPrompt] = useState('');
  const [excelFile, setExcelFile] = useState<File | null>(null);

  const [docTopic, setDocTopic] = useState('');
  const [docType, setDocType] = useState('corporate_report');
  const [docDetails, setDocDetails] = useState('');

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  useEffect(() => {
    const loadUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
        return;
      }

      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (data) {
        setProfile(data);
      } else if (error) {
        console.error('Profile fetch error:', error);
      }
      setLoadingAuth(false);
    };

    loadUser();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const triggerFileDownload = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    if (profile.credits < 1) {
      setStatusMsg({ type: 'error', text: 'You have used all 5 free credits! More credits coming soon.' });
      return;
    }

    setGenerating(true);
    setStatusMsg(null);

    try {
      let response: Response;
      let defaultFilename = 'Ofrin_Output';

      const orgContext = profile.company_name
        ? ` (Prepared for ${profile.company_name}, Role: ${profile.user_role})`
        : '';

      if (activeTab === 'ppt') {
        defaultFilename = `Ofrin_Deck_${Date.now()}.pptx`;
        response = await fetch(`${API_URL}/api/generate/ppt`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: profile.id,
            topic: `${pptTopic}${orgContext}`,
            num_slides: pptSlides,
            audience: `${profile.company_name || 'Indian Professionals'} & Stakeholders`,
            theme: pptTheme,
          }),
        });
      } else if (activeTab === 'excel') {
        defaultFilename = `Ofrin_Analytics_${Date.now()}.xlsx`;
        const formData = new FormData();
        formData.append('user_id', profile.id);
        formData.append('prompt', `${excelPrompt}${orgContext}`);
        if (excelFile) {
          formData.append('file', excelFile);
        }

        response = await fetch(`${API_URL}/api/generate/excel`, {
          method: 'POST',
          body: formData,
        });
      } else {
        defaultFilename = `Ofrin_Doc_${Date.now()}.docx`;
        response = await fetch(`${API_URL}/api/generate/docs`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: profile.id,
            topic: docTopic,
            doc_type: docType,
            details: `Prepared by ${profile.full_name} (${profile.user_role}) at ${profile.company_name || 'Organization'}. ${docDetails}`,
            theme: docType,
          }),
        });
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || 'Generation failed. Please check backend connection.');
      }

      const blob = await response.blob();
      triggerFileDownload(blob, defaultFilename);

      setProfile((prev) => (prev ? { ...prev, credits: Math.max(0, prev.credits - 1) } : null));
      setStatusMsg({ type: 'success', text: 'Your file has been generated and downloaded!' });
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Something went wrong.' });
    } finally {
      setGenerating(false);
    }
  };

  if (loadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-orange-500 to-amber-400 flex items-center justify-center font-bold text-slate-950 text-lg">
              O
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight">Ofrin AI</span>
              <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30">
                India Suite
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
              <Building2 className="w-4 h-4 text-orange-400" />
              <span className="text-sm font-medium text-slate-200">
                {profile?.company_name || profile?.full_name}
              </span>
            </div>

            <div className="flex items-center gap-1.5 bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-3 py-1.5 rounded-lg text-sm font-semibold">
              <Coins className="w-4 h-4 text-emerald-400" />
              <span>{profile?.credits ?? 0} Credits</span>
            </div>

            <button
              onClick={handleLogout}
              title="Logout"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            Welcome back, <span className="text-orange-600">{profile?.full_name}</span>
          </h1>
          <p className="text-slate-600 mt-1">
            {profile?.company_name
              ? `Workspace: ${profile.company_name} • Auto-applied to your presentations & documents`
              : 'Create Indian-styled Presentations, Smart Excel Sheets, and Official Docs in seconds.'}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-200 mb-6">
          <button
            type="button"
            onClick={() => { setActiveTab('ppt'); setStatusMsg(null); }}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm transition ${
              activeTab === 'ppt'
                ? 'bg-slate-900 text-white shadow'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Presentation className="w-4 h-4 text-orange-500" />
            <span>PPT Deck</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('excel'); setStatusMsg(null); }}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm transition ${
              activeTab === 'excel'
                ? 'bg-slate-900 text-white shadow'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
            <span>Excel + Charts</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('docs'); setStatusMsg(null); }}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm transition ${
              activeTab === 'docs'
                ? 'bg-slate-900 text-white shadow'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-4 h-4 text-blue-500" />
            <span>Smart Docs</span>
          </button>
        </div>

        <form onSubmit={handleGenerate} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-6">
          {activeTab === 'ppt' && (
            <>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Presentation Topic
                </label>
                <textarea
                  required
                  rows={3}
                  value={pptTopic}
                  onChange={(e) => setPptTopic(e.target.value)}
                  placeholder="e.g., Q4 Growth Strategy & UPI Expansion Plan in Tier-2 Cities..."
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Indian Visual Theme
                  </label>
                  <select
                    value={pptTheme}
                    onChange={(e) => setPptTheme(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="startup_bharat">Startup Bharat (Navy &amp; Saffron)</option>
                    <option value="digital_india">Digital India (Ashoka Blue &amp; Green)</option>
                    <option value="royal_heritage">Royal Heritage (Maroon &amp; Gold)</option>
                    <option value="festive_vibrant">Festive Vibrant (Purple &amp; Magenta)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Number of Slides ({pptSlides})
                  </label>
                  <input
                    type="range"
                    min={4}
                    max={12}
                    value={pptSlides}
                    onChange={(e) => setPptSlides(Number(e.target.value))}
                    className="w-full accent-orange-600 mt-2"
                  />
                </div>
              </div>
            </>
          )}

          {activeTab === 'excel' && (
            <>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Describe Your Data or Analysis (Auto-generates Bar &amp; Pie Charts)
                </label>
                <textarea
                  rows={3}
                  required={!excelFile}
                  value={excelPrompt}
                  onChange={(e) => setExcelPrompt(e.target.value)}
                  placeholder="e.g., Monthly sales and profit breakdown across 6 Indian metro cities in INR..."
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Optional: Upload Rough CSV or Image (Bill / Handwritten Table / Screenshot)
                </label>
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-5 cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/30 transition">
                  <Upload className="w-6 h-6 text-slate-400 mb-1" />
                  <span className="text-sm font-medium text-slate-700">
                    {excelFile ? excelFile.name : 'Click to upload .CSV, .PNG, or .JPG'}
                  </span>
                  <input
                    type="file"
                    accept=".csv,.png,.jpg,.jpeg,.webp"
                    onChange={(e) => setExcelFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>
            </>
          )}

          {activeTab === 'docs' && (
            <>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Document Template
                  </label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="corporate_report">Corporate / Project Proposal</option>
                    <option value="official_letter">Official Indian Letter / Notice</option>
                    <option value="legal_agreement">Legal Contract / MoU / NDA</option>
                    <option value="academic_notes">Academic Assignment / Study Notes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Document Title / Subject
                  </label>
                  <input
                    type="text"
                    required
                    value={docTopic}
                    onChange={(e) => setDocTopic(e.target.value)}
                    placeholder="e.g., Vendor Service Agreement or Solar Project Proposal"
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Key Points, Budget (INR), or Specific Clauses
                </label>
                <textarea
                  rows={3}
                  value={docDetails}
                  onChange={(e) => setDocDetails(e.target.value)}
                  placeholder="Add recipient name, timeline, or specific terms..."
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}

          {statusMsg && (
            <div
              className={`p-4 rounded-xl text-sm font-medium flex items-center gap-2 ${
                statusMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {statusMsg.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
              <span>{statusMsg.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={generating}
            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-semibold text-base shadow-md flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Generating with Ofrin AI (1 Credit)...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>
                  Generate &amp; Download {activeTab === 'ppt' ? 'PPTX' : activeTab === 'excel' ? 'Excel' : 'Word Doc'}
                </span>
                <Download className="w-4 h-4 ml-1" />
              </>
            )}
          </button>
        </form>
      </main>
    </div>
  );
}
