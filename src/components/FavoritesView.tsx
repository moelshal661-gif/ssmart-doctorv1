import React from 'react';
import { Doctor } from '../types';
import DoctorCard from './DoctorCard';
import { Heart, ArrowLeft, Search } from 'lucide-react';

interface FavoritesViewProps {
  favoriteIds: string[];
  doctors: Doctor[];
  onViewProfile: (doctor: Doctor) => void;
  onToggleFavorite: (id: string) => void;
  onBookNow: (doctor: Doctor) => void;
  onBackToSearch: () => void;
}

export default function FavoritesView({
  favoriteIds,
  doctors,
  onViewProfile,
  onToggleFavorite,
  onBookNow,
  onBackToSearch,
}: FavoritesViewProps) {
  
  // Filter favorite doctors
  const favoriteDoctors = doctors.filter((d) => favoriteIds.includes(d.id));

  return (
    <div className="space-y-6 max-w-4xl mx-auto" dir="rtl" id="favorites-view">
      
      {/* Header section */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
          <h2 className="text-xl font-extrabold text-slate-900 font-sans">قائمة الأطباء المفضلة لديك</h2>
        </div>
        <button
          onClick={onBackToSearch}
          className="text-xs font-bold text-slate-600 hover:text-emerald-600 flex items-center gap-1 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>الرجوع للبحث والفلترة</span>
        </button>
      </div>

      {favoriteDoctors.length === 0 ? (
        <div className="text-center py-16 bg-white border border-slate-100 rounded-3xl space-y-4">
          <div className="w-14 h-14 bg-rose-50 text-rose-400 rounded-full flex items-center justify-center mx-auto border border-rose-100">
            <Heart className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-950 font-sans">لم تقم بإضافة أطباء في المفضلة بعد</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              تصفح الدليل الطبي الخاص بنا، واضغط على أيقونة القلب على كارت أي طبيب لحفظه هنا والوصول إليه بسرعة لاحقاً.
            </p>
          </div>
          <button
            onClick={onBackToSearch}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Search className="w-4 h-4" />
            <span>البدء في تصفح الأطباء الآن</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-slate-500">تم حفظ {favoriteDoctors.length} أطباء في قائمتك المفضلة للوصول السريع والحجز الطارئ:</p>
          <div className="space-y-4">
            {favoriteDoctors.map((doc) => (
              <DoctorCard
                key={doc.id}
                doctor={doc}
                onViewProfile={onViewProfile}
                isFavorite={true}
                onToggleFavorite={onToggleFavorite}
                onBookNow={onBookNow}
              />
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
