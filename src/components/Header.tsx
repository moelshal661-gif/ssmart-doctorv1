import React from 'react';
import { Stethoscope, PlusCircle, Activity, Sparkles, Heart, CalendarCheck, LogOut, UserCheck } from 'lucide-react';
import { Patient } from '../types';

interface HeaderProps {
  activeTab: 'search' | 'register' | 'future-lab' | 'favorites' | 'bookings';
  setActiveTab: (tab: 'search' | 'register' | 'future-lab' | 'favorites' | 'bookings') => void;
  favoritesCount: number;
  bookingsCount: number;
  currentUser: Patient | null;
  onLogout: () => void;
}

export default function Header({ 
  activeTab, 
  setActiveTab, 
  favoritesCount, 
  bookingsCount,
  currentUser,
  onLogout
}: HeaderProps) {
  return (
    <header className="bg-white border-b border-slate-100 sticky top-0 z-40 shadow-xs" id="main-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo and Brand */}
          <div className="flex items-center justify-between w-full md:w-auto">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('search')} id="brand-logo">
              <div className="p-2.5 bg-emerald-50 rounded-2xl border border-emerald-100/80 text-emerald-600 shadow-sm animate-pulse">
                <Stethoscope className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-sans flex items-center gap-1.5">
                  دليل الأطباء <span className="text-emerald-600 font-extrabold text-xs bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">الذكي</span>
                </h1>
                <p className="text-xs text-slate-500 mt-0.5 max-w-sm font-sans">
                  &ldquo;اعثر على طبيبك المناسب... في المكان المناسب... وفي الوقت المناسب.&rdquo;
                </p>
              </div>
            </div>

            {/* Micro Patient Info for Mobile */}
            {currentUser && (
              <div className="md:hidden flex items-center gap-1.5 bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-1 rounded-lg">
                <UserCheck className="w-3.5 h-3.5" />
                <span className="line-clamp-1">{currentUser.name.split(' ')[0]}</span>
              </div>
            )}
          </div>

          {/* Navigation Controls & Patient Status Area */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full md:w-auto justify-end">
            
            <div className="flex flex-wrap items-center gap-2.5 md:gap-3" id="navigation-tabs">
              <button
                id="tab-search"
                onClick={() => setActiveTab('search')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  activeTab === 'search'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-100'
                }`}
              >
                <Activity className="w-4 h-4" />
                <span>بحث عن طبيب</span>
              </button>

              <button
                id="tab-favorites"
                onClick={() => setActiveTab('favorites')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative ${
                  activeTab === 'favorites'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-100'
                }`}
              >
                <Heart className="w-4 h-4" />
                <span>المفضلة</span>
                {favoritesCount > 0 && (
                  <span className="absolute -top-1.5 -left-1.5 bg-rose-500 text-white text-xxs font-bold px-1.5 py-0.5 rounded-full animate-bounce">
                    {favoritesCount}
                  </span>
                )}
              </button>

              <button
                id="tab-bookings"
                onClick={() => setActiveTab('bookings')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative ${
                  activeTab === 'bookings'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-100'
                }`}
              >
                <CalendarCheck className="w-4 h-4" />
                <span>حجوزاتي</span>
                {bookingsCount > 0 && (
                  <span className="absolute -top-1.5 -left-1.5 bg-amber-500 text-white text-xxs font-bold px-1.5 py-0.5 rounded-full animate-bounce">
                    {bookingsCount}
                  </span>
                )}
              </button>

              <button
                id="tab-register"
                onClick={() => setActiveTab('register')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  activeTab === 'register'
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-100'
                }`}
              >
                <PlusCircle className="w-4 h-4" />
                <span>بوابة الأطباء (انضمام)</span>
              </button>

              <button
                id="tab-future-lab"
                onClick={() => setActiveTab('future-lab')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  activeTab === 'future-lab'
                    ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md shadow-teal-600/10'
                    : 'bg-teal-50/50 text-teal-700 hover:bg-teal-50 border border-teal-100/50'
                }`}
              >
                <Sparkles className="w-4 h-4 text-amber-500 animate-spin-slow" />
                <span>المختبر الصحي الذكي</span>
              </button>
            </div>

            {/* Patient Secure Auth Session Area */}
            <div className="flex items-center gap-2 border-r sm:border-r border-slate-100 sm:pr-3 shrink-0">
              {currentUser ? (
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/60 p-1.5 pr-3 rounded-2xl">
                  <div className="hidden sm:block text-right">
                    <span className="text-[10px] text-slate-400 font-sans block">أهلاً بالمريض:</span>
                    <strong className="text-xs text-slate-800 font-sans line-clamp-1">{currentUser.name}</strong>
                  </div>
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <button
                    onClick={onLogout}
                    title="تسجيل الخروج الآمن"
                    className="p-1.5 hover:bg-rose-50 text-rose-500 hover:text-rose-600 rounded-xl transition-all cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setActiveTab('bookings')}
                  className="w-full sm:w-auto text-center text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-sm shadow-amber-500/10"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>دخول المريض</span>
                </button>
              )}
            </div>

          </div>

        </div>
      </div>
    </header>
  );
}
