'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { DashboardHeader } from '@/components/dashboard/Header';
import { FirstCampaignModal } from '@/components/promotions/FirstCampaignModal';
import {
  ALL_CURATED_TEMPLATES,
  VIDEO_TEMPLATES,
  IMAGE_TEMPLATES,
} from '@/lib/templates';
import {
  Sparkles,
  Film,
  Video,
  Image as ImageIcon,
  Mic,
  Plus,
  Play,
  Clock,
  Star,
  Copy,
  Trash2,
  Download,
  FolderOpen,
  ArrowRight,
  Zap,
  CheckCircle2,
  ShieldCheck,
  Layers,
  ChevronRight,
  Sliders,
  Tag,
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Quick Command Deck
  const [quickMode, setQuickMode] = useState<'video' | 'image' | 'audio'>('video');
  const [quickPrompt, setQuickPrompt] = useState('');
  const [quickAspect, setQuickAspect] = useState<'16:9' | '9:16' | '1:1'>('16:9');

  // Active template category tab
  const [templateTab, setTemplateTab] = useState<'all' | 'video' | 'image'>('all');

  // Modal actions for projects
  const [renameModal, setRenameModal] = useState<{ id: string; title: string } | null>(null);
  const [deleteModal, setDeleteModal] = useState<{ id: string; title: string } | null>(null);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const authRes = await fetch('/api/auth/me', { cache: 'no-store' });
      if (authRes.status === 401) {
        setIsRedirecting(true);
        router.push('/login?returnUrl=/dashboard');
        return;
      }
      const authData = await authRes.json();
      setData(authData);

      // Fetch projects
      try {
        const projRes = await fetch('/api/projects');
        if (projRes.ok) {
          const pData = await projRes.json();
          setProjects(pData.projects || []);
        }
      } catch (e) {}

      // Fetch recent jobs
      try {
        const jobsRes = await fetch('/api/jobs');
        if (jobsRes.ok) {
          const jData = await jobsRes.json();
          setJobs(jData.jobs || []);
        }
      } catch (e) {}
    } catch (e) {
      console.error('Failed to load dashboard:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleLaunchQuickCreate = () => {
    const params = new URLSearchParams();
    params.set('mode', quickMode);
    if (quickPrompt.trim()) params.set('prompt', quickPrompt.trim());
    if (quickAspect) params.set('aspectRatio', quickAspect);
    router.push(`/create?${params.toString()}`);
  };

  const handleToggleFavorite = async (projectId: string, currentFav: boolean) => {
    try {
      await fetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFavorite: !currentFav }),
      });
      fetchDashboardData();
    } catch (e) {}
  };

  const handleDuplicate = async (projectId: string) => {
    try {
      await fetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'duplicate' }),
      });
      fetchDashboardData();
    } catch (e) {}
  };

  const handleRenameConfirm = async () => {
    if (!renameModal) return;
    try {
      await fetch(`/api/projects/${renameModal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: renameModal.title }),
      });
      setRenameModal(null);
      fetchDashboardData();
    } catch (e) {}
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal) return;
    try {
      await fetch(`/api/projects/${deleteModal.id}`, {
        method: 'DELETE',
      });
      setDeleteModal(null);
      fetchDashboardData();
    } catch (e) {}
  };

  if (isRedirecting) {
    return (
      <div className="min-h-screen bg-white text-[#17191D] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-8 h-8 border-2 border-[#5145CD] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-[#17191D]">Session expired</p>
          <span className="text-xs text-[#667085]">Redirecting to sign in...</span>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen md:h-screen md:h-[100dvh] w-full bg-white flex flex-col md:flex-row text-[#17191D] overflow-x-hidden md:overflow-hidden">
        <div className="hidden md:block w-60 h-full shrink-0 border-r border-[#E5E7EB] bg-[#F7F8FA] p-4 space-y-4">
          <div className="h-8 w-32 bg-[#E5E7EB] rounded-lg animate-pulse" />
          <div className="space-y-2 pt-6">
            <div className="h-8 w-full bg-[#E5E7EB] rounded-lg animate-pulse" />
            <div className="h-8 w-full bg-[#E5E7EB] rounded-lg animate-pulse" />
            <div className="h-8 w-full bg-[#E5E7EB] rounded-lg animate-pulse" />
          </div>
        </div>
        <div className="flex-1 h-full flex flex-col p-4 sm:p-8 space-y-6">
          <div className="h-8 w-64 bg-[#F7F8FA] rounded-lg animate-pulse" />
          <div className="h-72 w-full bg-[#F7F8FA] rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  const user = data?.user || { displayName: 'Creator', role: 'creator' };
  const credits = data?.credits || { availableBalance: 0, reservedBalance: 0 };
  const plan = data?.subscription?.plan || { name: 'Free Explorer' };

  const displayedTemplates =
    templateTab === 'all'
      ? ALL_CURATED_TEMPLATES.slice(0, 6)
      : templateTab === 'video'
      ? VIDEO_TEMPLATES.slice(0, 6)
      : IMAGE_TEMPLATES.slice(0, 6);

  return (
    <div className="min-h-screen md:h-screen md:h-[100dvh] w-full flex flex-col md:flex-row overflow-x-hidden md:overflow-hidden text-[#17191D] bg-white relative">
      {/* FIRST20 Modal for Eligible New Users */}
      <FirstCampaignModal />

      {/* Studio Nav Rail */}
      <Sidebar userRole={user.role} credits={credits} />

      {/* Main Viewport */}
      <div className="flex-1 min-w-0 flex flex-col md:h-full md:overflow-y-auto overflow-x-hidden overscroll-contain relative bg-white pb-24 md:pb-8">
        <DashboardHeader
          displayName={user.displayName}
          avatarUrl={user.avatarUrl}
          role={user.role}
          credits={credits.availableBalance}
          workspaceName={data?.workspace?.name}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-8 text-left min-w-0">
          {/* Welcome Banner */}
          <div className="p-6 rounded-2xl bg-[#F7F8FA] border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#17191D] tracking-tight">
                Welcome back, {user.displayName}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-[#667085]">
                Gemini Omni 1.1 Flash Engine is ready. You currently have{' '}
                <strong className="text-[#17191D]">{credits.availableBalance.toLocaleString()} credits</strong> available.
              </p>
            </div>

            <div className="flex flex-wrap xs:flex-nowrap items-center gap-2 shrink-0 w-full sm:w-auto">
              <Link
                href="/checkout?type=pack&id=pack_5000"
                className="flex-1 sm:flex-initial text-center justify-center px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-[#17191D] border border-[#E5E7EB] text-xs font-semibold shadow-2xs transition-all flex items-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5 text-[#5145CD]" />
                <span>Top Up (5,000 Credits)</span>
              </Link>
              <Link
                href="/create"
                className="flex-1 sm:flex-initial text-center justify-center px-4 py-2 rounded-xl bg-[#5145CD] hover:bg-[#4338CA] text-white text-xs font-semibold shadow-xs transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Create Ad</span>
              </Link>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* FLAGSHIP OPENHIGGS STUDIO HERO & QUICK-GENERATOR */}
          {/* ========================================================================= */}
          <div className="relative rounded-3xl p-6 sm:p-7 bg-[#0B0F17] text-white border-2 border-[#d1fe17]/40 shadow-[0_10px_35px_rgba(209,254,23,0.12)] overflow-hidden">
            {/* Background Glow Accents */}
            <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#d1fe17]/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#5145CD]/20 blur-3xl" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                {/* Status Badges */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#152212] border border-[#d1fe17]/50 text-[#d1fe17] text-[11px] font-black uppercase tracking-wider shadow-xs">
                    <span className="w-2 h-2 rounded-full bg-[#d1fe17] animate-ping" />
                    <span>OpenHiggs Studio</span>
                  </span>
                  <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-white/10 text-slate-300 border border-white/10">
                    38 Foundation Models Live
                  </span>
                  <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#FF2D78]/20 text-[#FF66B2] border border-[#FF2D78]/30 font-bold">
                    Seedance 2.5 • Kling 3.0 • Wan 3 • Flux 3
                  </span>
                </div>

                {/* Main Heading */}
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug">
                  Direct Foundation Model Generation Engine
                </h2>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Generate broadcast-grade cinematic videos, 4K camera trajectories, and photorealistic imagery with all 38 OpenHiggs foundation models. Run via cloud credits or bring your own API key.
                </p>

                {/* Quick Model Launchers */}
                <div className="pt-1 flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-slate-400">Popular Engines:</span>
                  {[
                    { name: 'Seedance 2.5', tag: 'Director 4K', color: 'border-[#d1fe17]/40 text-[#d1fe17] bg-[#121c10]' },
                    { name: 'Kling 3.0 Pro', tag: 'Motion Pro', color: 'border-pink-500/40 text-pink-300 bg-pink-950/30' },
                    { name: 'Soul Cinema', tag: 'Fluid Physics', color: 'border-blue-500/40 text-blue-300 bg-blue-950/30' },
                    { name: 'Wan 3 Prime', tag: 'HDR Cinema', color: 'border-indigo-500/40 text-indigo-300 bg-indigo-950/30' },
                    { name: 'Flux 3', tag: 'Typography', color: 'border-purple-500/40 text-purple-300 bg-purple-950/30' },
                  ].map((m, idx) => (
                    <Link
                      key={idx}
                      href="/openhiggs"
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all hover:scale-105 ${m.color}`}
                    >
                      <span>{m.name}</span>
                      <span className="text-[9px] opacity-75 font-mono">({m.tag})</span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0 sm:w-auto">
                <Link
                  href="/openhiggs"
                  className="px-6 py-3 rounded-xl bg-[#d1fe17] hover:bg-[#ddfe50] text-[#0f1505] font-black text-xs sm:text-sm shadow-[0_0_20px_rgba(209,254,23,0.4)] transition-all flex items-center justify-center gap-2 group cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#0f1505]" />
                  <span>Launch OpenHiggs Studio</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  href="/pricing"
                  className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs border border-white/15 transition-all text-center flex items-center justify-center gap-1.5"
                >
                  <Tag className="w-3.5 h-3.5 text-slate-400" />
                  <span>View OpenHiggs Plans (3 Plans • 20% OFF)</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Quick Start Creation Deck */}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#667085] mb-3">
              What would you like to create today?
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-4">
              {/* Card 0: Fluvia vLabs AI Audio Studio */}
              <Link
                href="/vlabs/studio"
                className="p-5 rounded-2xl bg-gradient-to-br from-[#061512] via-[#091b17] to-[#040c0a] text-white border-2 border-emerald-500/50 hover:border-emerald-400 hover:shadow-[0_0_25px_rgba(16,185,129,0.25)] transition-all group relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                    <Mic className="w-5 h-5" />
                  </div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-base text-white">Fluvia vLabs</h3>
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                      {data?.vlabsLicence?.status === 'active'
                        ? `Active (${data.vlabsLicence.durationMonths || 48}m)`
                        : 'Pro Audio'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                    AI Voiceover, Voice Cloning, Video Dubbing & 15+ Multilingual Voices with studio mastering.
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-1 text-xs font-bold text-emerald-400">
                  <span>Open Audio Studio</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>

              {/* Card 1: OpenHiggs Studio */}
              <Link
                href="/openhiggs"
                className="p-5 rounded-2xl bg-[#0B0F17] text-white border-2 border-[#d1fe17]/40 hover:border-[#d1fe17] hover:shadow-[0_0_25px_rgba(209,254,23,0.2)] transition-all group relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#d1fe17]/20 border border-[#d1fe17]/30 text-[#d1fe17] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-base text-white">OpenHiggs Studio</h3>
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#121c10] text-[#d1fe17] border border-[#d1fe17]/40">
                      38 Models
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                    Seedance 2.5, Kling 3.0, Soul Cinema, Wan 3, and Flux 3 in one unified studio.
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-1 text-xs font-bold text-[#d1fe17]">
                  <span>Open Studio</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>

              {/* Card 2: Free Image Studio (Cloudflare Workers AI) */}
              <Link
                href="/ai-image-generator"
                className="p-5 rounded-2xl bg-gradient-to-br from-amber-50/70 via-white to-orange-50/40 border-2 border-amber-300 hover:border-amber-400 hover:shadow-md transition-all group relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                    <ImageIcon className="w-5 h-5 text-amber-600" />
                  </div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-base text-slate-900">Free Image Studio</h3>
                    <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                      100k Free
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                    Cloudflare Workers AI: Stable Diffusion XL & Flux 1 Schnell at 0 credit cost.
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-1 text-xs font-bold text-amber-700">
                  <span>Generate Free</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>

              {/* Card 3: Vox AI Motion Graphics Studio */}
              <Link
                href="/studios/motion-graphics"
                className="p-5 rounded-2xl bg-gradient-to-br from-violet-50/80 via-white to-purple-50/50 border-2 border-violet-400 hover:border-violet-600 hover:shadow-lg hover:shadow-violet-500/10 transition-all group relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-violet-600/10 text-violet-700 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                    <Film className="w-5 h-5 text-violet-700" />
                  </div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-base text-slate-900">Vox Motion Studio</h3>
                    <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded-full bg-violet-100 text-violet-900 border border-violet-300">
                      2 Free Tries
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                    Paper-collage explainer video generator with living posters, 7 themes, and script beat map.
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-1 text-xs font-bold text-violet-700">
                  <span>Create Living Poster</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>

              {/* Card 4: AI Video Ad */}
              <Link
                href="/create?mode=video"
                className="p-5 rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#5145CD]/40 hover:shadow-md transition-all group relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#5145CD]/10 text-[#5145CD] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                    <Video className="w-5 h-5" />
                  </div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-base text-[#17191D]">AI Video Ad</h3>
                    <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#5145CD] border border-[#5145CD]/20">
                      15 cr / video
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#667085] leading-relaxed">
                    Turn product URLs or descriptions into multi-scene cinematic commercial spots with Gemini Omni.
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-[#5145CD]">
                  <span>Launch Video Studio</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>

              {/* Card 3: AI Product Photography */}
              <Link
                href="/create?mode=image"
                className="p-5 rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#5145CD]/40 hover:shadow-md transition-all group relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#5145CD]/10 text-[#5145CD] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-base text-[#17191D]">Product Photography</h3>
                    <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#5145CD] border border-[#5145CD]/20">
                      5 cr / image
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#667085] leading-relaxed">
                    Generate 4K studio-lit product imagery, advertising banners, and social catalog shots.
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-[#5145CD]">
                  <span>Launch Image Studio</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>

              {/* Card 4: AI Voiceover */}
              <Link
                href="/create?mode=audio"
                className="p-5 rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#5145CD]/40 hover:shadow-md transition-all group relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#5145CD]/10 text-[#5145CD] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                    <Mic className="w-5 h-5" />
                  </div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-base text-[#17191D]">AI Voice-Over</h3>
                    <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#5145CD] border border-[#5145CD]/20">
                      2 cr / voice
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#667085] leading-relaxed">
                    Generate studio-quality voice-overs in 29+ languages with emotional pacing and ElevenLabs.
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-[#5145CD]">
                  <span>Launch Voice Studio</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </div>
          </div>

          {/* Quick Prompt Command Bar */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#F7F8FA] border border-[#E5E7EB]">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={quickPrompt}
                  onChange={(e) => setQuickPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLaunchQuickCreate()}
                  placeholder="Describe your product ad (e.g. Cinematic luxury watch commercial with water droplets and dramatic rim lighting)..."
                  className="w-full bg-white rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#17191D] border border-[#E5E7EB] focus:outline-none focus:border-[#5145CD] focus:ring-2 focus:ring-[#5145CD]/20 placeholder:text-[#667085]/60"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={quickAspect}
                  onChange={(e: any) => setQuickAspect(e.target.value)}
                  className="bg-white rounded-xl px-3 py-2.5 text-xs font-semibold text-[#17191D] border border-[#E5E7EB] focus:outline-none focus:border-[#5145CD] cursor-pointer"
                >
                  <option value="16:9">16:9 Cinema</option>
                  <option value="9:16">9:16 Reel / Story</option>
                  <option value="1:1">1:1 Square Post</option>
                </select>

                <button
                  type="button"
                  onClick={handleLaunchQuickCreate}
                  className="px-5 py-2.5 rounded-xl bg-[#5145CD] hover:bg-[#4338CA] text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate</span>
                </button>
              </div>
            </div>
          </div>

          {/* Active Generation Jobs / Telemetry Feed */}
          {jobs.length > 0 && (
            <div className="p-5 rounded-2xl bg-white border border-[#E5E7EB] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#17191D] flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#5145CD]" />
                  <span>Recent Generation Tasks</span>
                </h3>
                <span className="text-xs text-[#667085]">{jobs.length} total tasks</span>
              </div>

              <div className="space-y-2">
                {jobs.slice(0, 3).map((job) => (
                  <div
                    key={job.id}
                    className="p-3 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB] flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      {job.status === 'completed' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <div className="w-4 h-4 border-2 border-[#5145CD] border-t-transparent rounded-full animate-spin shrink-0" />
                      )}
                      <div>
                        <p className="font-semibold text-[#17191D] capitalize">{job.type || 'Generation'}</p>
                        <p className="text-[11px] text-[#667085] truncate max-w-md">
                          {job.prompt || job.inputParams?.prompt || 'Asset generation request'}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full capitalize font-semibold ${
                        job.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {job.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Real Projects Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-[#17191D]">Recent Projects</h2>
                <p className="text-xs text-[#667085]">Continue editing or export your campaign assets</p>
              </div>
              <Link
                href="/dashboard/projects"
                className="text-xs font-semibold text-[#5145CD] hover:underline flex items-center gap-1"
              >
                <span>View all projects</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {projects.length === 0 ? (
              <div className="p-10 rounded-2xl bg-[#F7F8FA] border border-[#E5E7EB] text-center space-y-3">
                <div className="w-12 h-12 rounded-xl bg-white border border-[#E5E7EB] flex items-center justify-center mx-auto text-[#667085]">
                  <FolderOpen className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-sm text-[#17191D]">No projects created yet</h3>
                <p className="text-xs text-[#667085] max-w-sm mx-auto">
                  Start your first creative campaign or pick a curated template from the library below.
                </p>
                <Link
                  href="/create"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5145CD] hover:bg-[#4338CA] text-white text-xs font-semibold shadow-xs transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Project</span>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {projects.slice(0, 6).map((proj) => (
                  <div
                    key={proj.id}
                    className="rounded-xl bg-white border border-[#E5E7EB] hover:border-[#D1D5DB] hover:shadow-sm transition-all overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative aspect-video w-full bg-[#F7F8FA] flex items-center justify-center overflow-hidden">
                      {proj.thumbnailUrl ? (
                        <img src={proj.thumbnailUrl} alt={proj.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="text-xs text-[#667085] font-mono flex items-center gap-1.5">
                          <Video className="w-4 h-4 text-[#5145CD]" />
                          <span>Creative Timeline</span>
                        </div>
                      )}
                      <span className="absolute top-2 left-2 text-[10px] font-mono px-2 py-0.5 rounded bg-black/60 text-white backdrop-blur-xs font-semibold">
                        {proj.aspectRatio || '16:9'}
                      </span>
                    </div>

                    <div className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-bold text-sm text-[#17191D] truncate">{proj.title}</h4>
                        <button
                          type="button"
                          onClick={() => handleToggleFavorite(proj.id, proj.isFavorite)}
                          className="text-[#667085] hover:text-amber-500 transition-colors"
                        >
                          <Star className={`w-3.5 h-3.5 ${proj.isFavorite ? 'text-amber-500 fill-amber-500' : ''}`} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-[#667085] pt-2 border-t border-[#E5E7EB]">
                        <span>{new Date(proj.updatedAt || proj.createdAt).toLocaleDateString()}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleDuplicate(proj.id)}
                            title="Duplicate"
                            className="hover:text-[#17191D]"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteModal({ id: proj.id, title: proj.title })}
                            title="Delete"
                            className="hover:text-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <Link
                            href={`/create?projectId=${proj.id}`}
                            className="text-[#5145CD] font-semibold hover:underline"
                          >
                            Edit
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Flagship Cinematic Video Showcases */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#F7F8FA] border border-[#E5E7EB] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#5145CD]/10 text-[#5145CD] text-[11px] font-semibold mb-1">
                  <Film className="w-3.5 h-3.5" />
                  <span>Cinematic 1080p Engine Showcases</span>
                </div>
                <h3 className="text-base font-bold text-[#17191D]">Production-Ready Flagship Video Spots</h3>
                <p className="text-xs text-[#667085]">Hover to preview photorealistic scenes generated with Google Gemini Omni & Kling</p>
              </div>
              <Link
                href="/create"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5145CD] hover:bg-[#4338CA] text-white text-xs font-semibold shadow-xs transition-colors self-start sm:self-auto"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Create Video Ad</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {[
                { title: 'Orbital Spacewalk', tag: 'Sci-Fi 1080p', video: '/media/showcase/vidai-astronaut-spacewalk.mp4', poster: '/media/showcase/vidai-astronaut-spacewalk.jpg', href: '/templates/orbital-spacewalk-cinematic-sci-fi' },
                { title: 'Amazonia Expedition', tag: 'Adventure 1080p', video: '/media/showcase/vidai-jungle-expedition.mp4', poster: '/media/showcase/vidai-jungle-expedition.jpg', href: '/templates/amazonia-expedition-cinematic-adventure' },
                { title: 'Swan Elegance Gala', tag: 'Haute Couture 1080p', video: '/media/showcase/vidai-haute-couture-skaters.mp4', poster: '/media/showcase/vidai-haute-couture-skaters.jpg', href: '/templates/swan-elegance-haute-couture-ice-gala' },
                { title: 'Apex Powder Descent', tag: 'Extreme Sports 720p', video: '/media/showcase/vidai-snow-avalanche.mp4', poster: '/media/showcase/vidai-snow-avalanche.jpg', href: '/templates/apex-descent-extreme-powder-snowboarding' },
                { title: 'Neo-Tokyo GP Drift', tag: 'Cyberpunk 720p', video: '/media/showcase/vidai-cyberpunk-superbike.mp4', poster: '/media/showcase/vidai-cyberpunk-superbike.jpg', href: '/templates/neo-tokyo-gp-cyberpunk-superbike-street-race' },
              ].map((v) => (
                <Link
                  key={v.title}
                  href={v.href}
                  className="group relative rounded-xl overflow-hidden bg-[#17191D] aspect-[16/10] border border-[#E5E7EB] hover:border-[#5145CD] hover:shadow-md transition-all flex flex-col justify-end"
                >
                  <img src={v.poster} alt={v.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  <video
                    src={v.video}
                    poster={v.poster}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                    onMouseLeave={(e) => {
                      e.currentTarget.pause();
                      e.currentTarget.currentTime = 0;
                    }}
                    className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  />
                  <div className="relative z-10 p-2.5 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-white">
                    <span className="text-[9px] font-mono font-semibold px-1.5 py-0.2 rounded bg-white/20 backdrop-blur-xs">{v.tag}</span>
                    <p className="text-xs font-bold truncate mt-1 text-white">{v.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Curated Ad Templates Shelf */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-[#17191D]">Curated Ad Templates</h2>
                <p className="text-xs text-[#667085]">Production-ready storyboards with proven marketing hooks</p>
              </div>

              {/* Category Filter Tabs */}
              <div className="inline-flex p-1 rounded-xl bg-[#F7F8FA] border border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setTemplateTab('all')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    templateTab === 'all'
                      ? 'bg-white text-[#17191D] shadow-2xs'
                      : 'text-[#667085] hover:text-[#17191D]'
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setTemplateTab('video')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    templateTab === 'video'
                      ? 'bg-white text-[#17191D] shadow-2xs'
                      : 'text-[#667085] hover:text-[#17191D]'
                  }`}
                >
                  Video
                </button>
                <button
                  type="button"
                  onClick={() => setTemplateTab('image')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    templateTab === 'image'
                      ? 'bg-white text-[#17191D] shadow-2xs'
                      : 'text-[#667085] hover:text-[#17191D]'
                  }`}
                >
                  Image
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedTemplates.map((tmpl) => (
                <div
                  key={tmpl.id}
                  className="rounded-xl bg-white border border-[#E5E7EB] hover:border-[#D1D5DB] hover:shadow-sm transition-all overflow-hidden flex flex-col justify-between"
                >
                  <div className="relative aspect-video w-full bg-[#17191D] overflow-hidden group/card">
                    <img
                      src={tmpl.thumbnail}
                      alt={tmpl.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover/card:scale-105"
                    />
                    {tmpl.videoPreview && (
                      <video
                        src={tmpl.videoPreview}
                        poster={tmpl.thumbnail}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                        onMouseLeave={(e) => {
                          e.currentTarget.pause();
                          e.currentTarget.currentTime = 0;
                        }}
                        className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover/card:opacity-100 transition-opacity duration-300"
                      />
                    )}
                    <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-3">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/20 text-white backdrop-blur-xs font-semibold">
                        {tmpl.category}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <h4 className="font-bold text-sm text-[#17191D] truncate">{tmpl.title}</h4>
                    <p className="text-xs text-[#667085] line-clamp-2 leading-relaxed">
                      {tmpl.description}
                    </p>
                    <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between">
                      <span className="text-[11px] font-mono text-[#667085] font-semibold">
                        {tmpl.estimatedCredits} credits
                      </span>
                      <Link
                        href={`/templates/${tmpl.id}`}
                        className="text-xs font-semibold text-[#5145CD] hover:underline flex items-center gap-1"
                      >
                        <span>Use Template</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setDeleteModal(null)} />
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl border border-[#E5E7EB] space-y-4">
            <h3 className="font-bold text-base text-[#17191D]">Delete Project?</h3>
            <p className="text-xs text-[#667085]">
              Are you sure you want to delete &ldquo;{deleteModal.title}&rdquo;? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModal(null)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#667085] hover:bg-[#F7F8FA]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
