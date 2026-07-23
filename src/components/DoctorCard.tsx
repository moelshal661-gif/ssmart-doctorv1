import React from 'react';
import { Doctor } from '../types';
import { Star, MapPin, DollarSign, Heart, Phone, Award, ShieldCheck, CheckCircle2, UserCheck } from 'lucide-react';

interface DoctorCardProps {
  key?: string;
  doctor: Doctor;
  onViewProfile: (doctor: Doctor) => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onBookNow: (doctor: Doctor) => void;
}

export default function DoctorCard({ doctor, onViewProfile, isFavorite, onToggleFavorite, onBookNow }: DoctorCardProps) {
  // Format the sub-specialties to display at most 2 to keep cards clean
  const visibleSubSpecialties = doctor.subSpecialties.slice(0, 2);

  return (
    <div
      className="bg-white rounded-2xl border border-slate-100 hover:border-emerald-100 shadow-xs hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col sm:flex-row gap-5 p-5 relative group"
      id={`doctor-card-${doctor.id}`}
    >
      
      {/* Favorite Button (floating absolute) */}
      <button
        onClick={() => onToggleFavorite(doctor.id)}
        className={`absolute top-4 left-4 p-2.5 rounded-xl border transition-all duration-200 cursor-pointer z-10 ${
          isFavorite
            ? 'bg-rose-50 border-rose-100 text-rose-500 hover:bg-rose-100/70'
            : 'bg-white/85 backdrop-blur-xs border-slate-100 text-slate-400 hover:text-rose-500 hover:border-rose-100'
        }`}
        title="أضف إلى المفضلة"
        id={`btn-fav-${doctor.id}`}
      >
        <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500' : ''}`} />
      </button>

      {/* Doctor Image & Badge Section */}
      <div className="relative w-full sm:w-36 h-36 rounded-xl overflow-hidden shrink-0 bg-slate-100 self-center">
        <img
          src={doctor.photo}
          alt={doctor.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        {/* Available now banner */}
        {doctor.availableNow ? (
          <span className="absolute bottom-2 right-2 bg-emerald-500/95 backdrop-blur-xs text-white text-xxs font-bold px-2 py-1 rounded-lg flex items-center gap-1 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
            متاح الآن
          </span>
        ) : (
          <span className="absolute bottom-2 right-2 bg-slate-700/90 backdrop-blur-xs text-white text-xxs font-bold px-2 py-1 rounded-lg">
            غير متاح حالياً
          </span>
        )}
      </div>

      {/* Doctor Content details */}
      <div className="flex-1 flex flex-col justify-between" id={`doctor-info-${doctor.id}`}>
        <div>
          {/* Header row with badges */}
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
              {doctor.specialty}
            </span>
            <span className="text-xs font-medium text-slate-500 bg-slate-50 px-2 py-0.5 rounded-md">
              {doctor.degree}
            </span>
            {doctor.isVerified && (
              <span className="text-xxs font-bold text-sky-600 bg-sky-50 px-1.5 py-0.5 rounded-md border border-sky-100 flex items-center gap-0.5">
                <UserCheck className="w-3 h-3" />
                موثق
              </span>
            )}
          </div>

          {/* Name & Title */}
          <h3 className="text-lg font-bold text-slate-900 font-sans hover:text-emerald-600 transition-colors mb-1">
            {doctor.name}
          </h3>

          {/* Daily availability status alert */}
          {doctor.dailyStatus && doctor.dailyStatus !== 'active' && (
            <div className={`mb-2 p-2 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 animate-pulse ${
              doctor.dailyStatus === 'sick'
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : doctor.dailyStatus === 'unavailable'
                ? 'bg-slate-50 border-slate-200 text-slate-700'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}>
              <span>
                {doctor.dailyStatus === 'traveling' && '✈️ الطبيب مسافر حالياً (خارج عيادته)'}
                {doctor.dailyStatus === 'sick' && '🤒 الطبيب في إجازة مرضية طارئة اليوم'}
                {doctor.dailyStatus === 'unavailable' && '🔒 الطبيب غير متاح اليوم لعذر طارئ'}
                {doctor.dailyStatus === 'custom' && `📢 تنويه هام: ${doctor.dailyStatusCustomText}`}
              </span>
            </div>
          )}

          {/* Experience or subspecialties */}
          <p className="text-xs text-slate-500 line-clamp-1 mb-2.5 flex items-center gap-1 font-sans">
            <Award className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>خبرة {doctor.experienceYears} سنة • {doctor.qualifications[0]}</span>
          </p>

          {/* Detailed tags */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {visibleSubSpecialties.map((sub, idx) => (
              <span key={idx} className="text-xxs font-medium text-slate-600 bg-slate-100/80 px-2 py-0.5 rounded-md">
                {sub}
              </span>
            ))}
            {doctor.subSpecialties.length > 2 && (
              <span className="text-xxs text-slate-400 self-center">
                +{doctor.subSpecialties.length - 2} تخصصات دقيقة
              </span>
            )}
          </div>
        </div>

        {/* Footer info: Location, Fee, Rating */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-3 border-t border-slate-100 text-xs text-slate-600">
          
          <div className="flex items-center gap-1.5 font-sans min-w-0" title={`${doctor.governorate}، ${doctor.city}`}>
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="truncate">{doctor.city} - {doctor.area}</span>
          </div>

          <div className="flex items-center gap-1.5 font-sans">
            <DollarSign className="w-4 h-4 text-slate-400 shrink-0" />
            <span>كشف: <strong className="text-slate-900 font-bold">{doctor.fees || 'غير محدد'}</strong> ج.م</span>
          </div>

          <div className="flex items-center gap-1 sm:justify-end font-sans col-span-2 sm:col-span-1">
            <div className="flex items-center gap-0.5 bg-amber-50 text-amber-700 font-bold px-2 py-0.5 rounded-lg border border-amber-100">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{doctor.rating.toFixed(1)}</span>
            </div>
            <span className="text-slate-400 text-xxs">({doctor.reviewsCount} تقييم)</span>
          </div>

        </div>
      </div>

      {/* Actions (right or below depending on screens) */}
      <div className="sm:w-44 flex flex-row sm:flex-col justify-end gap-2 shrink-0 border-t sm:border-t-0 sm:border-r border-slate-100 pt-3 sm:pt-0 sm:pr-4" id={`doctor-actions-${doctor.id}`}>
        
        <button
          onClick={() => onViewProfile(doctor)}
          className="flex-1 sm:flex-none text-center px-4 py-2 text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all cursor-pointer"
          id={`btn-view-${doctor.id}`}
        >
          التفاصيل والتقييمات
        </button>

        <button
          onClick={() => onBookNow(doctor)}
          className="flex-1 sm:flex-none text-center px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all shadow-xs cursor-pointer hover:shadow-emerald-600/10"
          id={`btn-book-${doctor.id}`}
        >
          حجز مسبق عاجل
        </button>

        {doctor.whatsapp && (
          <a
            href={`https://wa.me/${doctor.whatsapp}?text=مرحباً دكتور ${doctor.name}، أود الاستفسار عن حجز كشف طبي من خلال دليل الأطباء الذكي`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center justify-center gap-1 px-4 py-2 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 rounded-xl transition-all"
            id={`link-wa-${doctor.id}`}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>واتساب مباشر</span>
          </a>
        )}
      </div>

    </div>
  );
}
