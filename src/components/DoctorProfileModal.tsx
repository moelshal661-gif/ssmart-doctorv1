import React, { useState, FormEvent, useEffect } from 'react';
import { Doctor, Review, Booking, Patient } from '../types';
import { DAYS_ARABIC, INSURANCE_COMPANIES } from '../data';
import { X, Star, MapPin, Phone, MessageSquare, Plus, Check, ShieldAlert, Heart, Calendar, Clock, DollarSign, Award, ThumbsUp } from 'lucide-react';
import PatientAuthView from './PatientAuthView';

interface DoctorProfileModalProps {
  doctor: Doctor;
  reviews: Review[];
  onClose: () => void;
  onAddReview: (review: Omit<Review, 'id' | 'date'>) => void;
  onAddBooking: (booking: Omit<Booking, 'id'>) => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onNavigateToBookings?: () => void;
  currentUser: Patient | null;
  onAuthSuccess: (patient: Patient) => void;
}

export default function DoctorProfileModal({
  doctor,
  reviews,
  onClose,
  onAddReview,
  onAddBooking,
  isFavorite,
  onToggleFavorite,
  onNavigateToBookings,
  currentUser,
  onAuthSuccess,
}: DoctorProfileModalProps) {
  
  // Tab states: 'details' or 'reviews' or 'book'
  const [activeTab, setActiveTab] = useState<'details' | 'reviews' | 'book'>('details');
  
  // Review form states
  const [patientName, setPatientName] = useState('');
  const [ratingDiagnosis, setRatingDiagnosis] = useState(5);
  const [ratingPunctuality, setRatingPunctuality] = useState(5);
  const [ratingBehavior, setRatingBehavior] = useState(5);
  const [ratingCleanliness, setRatingCleanliness] = useState(5);
  const [ratingWaitingTime, setRatingWaitingTime] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Booking form states
  const [bookingName, setBookingName] = useState('');
  const [bookingPhone, setBookingPhone] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingSlot, setBookingSlot] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setBookingName(currentUser.name);
      setBookingPhone(currentUser.phone);
    } else {
      setBookingName('');
      setBookingPhone('');
    }
  }, [currentUser]);

  // Charity Booking States
  const [isCharityRequested, setIsCharityRequested] = useState(false);
  const [charityDiscountType, setCharityDiscountType] = useState<'none' | 'full' | 'half' | 'percentage'>('none');

  // Filter reviews for this doctor
  const doctorReviews = reviews.filter((r) => r.doctorId === doctor.id);

  // Calculate Average Criteria Ratings (from current reviews)
  const calculateCriteriaAverage = (key: keyof Omit<Review, 'id' | 'doctorId' | 'patientName' | 'date' | 'comment'>) => {
    if (doctorReviews.length === 0) return 5;
    const sum = doctorReviews.reduce((acc, r) => acc + (r[key] as number), 0);
    return parseFloat((sum / doctorReviews.length).toFixed(1));
  };

  const avgDiagnosis = calculateCriteriaAverage('ratingDiagnosis');
  const avgPunctuality = calculateCriteriaAverage('ratingPunctuality');
  const avgBehavior = calculateCriteriaAverage('ratingBehavior');
  const avgCleanliness = calculateCriteriaAverage('ratingCleanliness');
  const avgWaitingTime = calculateCriteriaAverage('ratingWaitingTime');
  const avgOverall = calculateCriteriaAverage('ratingOverall');

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!patientName.trim()) return;

    // Calculate overall average of these inputs
    const overall = parseFloat(
      ((ratingDiagnosis + ratingPunctuality + ratingBehavior + ratingCleanliness + ratingWaitingTime) / 5).toFixed(1)
    );

    onAddReview({
      doctorId: doctor.id,
      patientName,
      ratingDiagnosis,
      ratingPunctuality,
      ratingBehavior,
      ratingCleanliness,
      ratingWaitingTime,
      ratingOverall: overall,
      comment: reviewComment,
    });

    setReviewSuccess(true);
    setTimeout(() => {
      setReviewSuccess(false);
      // Reset form
      setPatientName('');
      setReviewComment('');
      setRatingDiagnosis(5);
      setRatingPunctuality(5);
      setRatingBehavior(5);
      setRatingCleanliness(5);
      setRatingWaitingTime(5);
    }, 3000);
  };

  const handleBookingSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!bookingName.trim() || !bookingPhone.trim() || !bookingDate || !bookingSlot) return;

    const fees = doctor.fees || 0;
    const isCharity = isCharityRequested && charityDiscountType !== 'none';
    let discountAmt = 0;
    if (isCharity) {
      if (charityDiscountType === 'full') {
        discountAmt = fees;
      } else if (charityDiscountType === 'half') {
        discountAmt = Math.round(fees / 2);
      } else if (charityDiscountType === 'percentage') {
        discountAmt = Math.round(fees * 0.25);
      }
    }

    onAddBooking({
      doctorId: doctor.id,
      patientId: currentUser?.id,
      patientName: bookingName,
      patientPhone: bookingPhone,
      date: bookingDate,
      timeSlot: bookingSlot,
      status: 'confirmed',
      isCharitySupported: isCharity,
      charityDiscountType: isCharity ? charityDiscountType : 'none',
      discountAmount: discountAmt,
      finalFees: fees - discountAmt,
    });

    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      setBookingName('');
      setBookingPhone('');
      setBookingDate('');
      setBookingSlot('');
      setIsCharityRequested(false);
      setCharityDiscountType('none');
    }, 4000);
  };

  // Simulated time slots
  const availableSlots = [
    '04:30 مساءً - 05:00 مساءً',
    '05:00 مساءً - 05:30 مساءً',
    '05:30 مساءً - 06:00 مساءً',
    '06:30 مساءً - 07:00 مساءً',
    '07:00 مساءً - 07:30 مساءً',
    '08:00 مساءً - 08:30 مساءً',
    '08:30 مساءً - 09:00 مساءً',
  ];

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-start sm:items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto" id={`modal-${doctor.id}`}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-none sm:max-h-[90vh] overflow-y-visible sm:overflow-hidden flex flex-col animate-scaleUp my-4 sm:my-0" dir="rtl">
        
        {/* Modal Top Hero / Header */}
        <div className="bg-slate-50 border-b border-slate-100 p-5 sm:p-6 relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 left-4 p-2 bg-white rounded-full border border-slate-200 text-slate-500 hover:text-slate-700 cursor-pointer shadow-xs transition-transform hover:rotate-90 duration-200"
            id="btn-close-modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
            {/* Photo */}
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shadow-md bg-slate-200 shrink-0">
              <img src={doctor.photo} alt={doctor.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>

            {/* Profile Brief */}
            <div className="flex-1 space-y-1.5 text-right">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
                  {doctor.specialty}
                </span>
                <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                  {doctor.degree}
                </span>
                {doctor.isVerified && (
                  <span className="text-xxs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md border border-sky-100 flex items-center gap-0.5">
                    <Check className="w-3.5 h-3.5" />
                    طبيب موثق ومعتمد
                  </span>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-sans">{doctor.name}</h2>
              <p className="text-xs sm:text-sm text-slate-500 font-sans">
                تخرج من <span className="text-slate-700 font-medium">{doctor.university}</span> (سنة {doctor.gradYear}) • خبرة عملية تزيد عن {doctor.experienceYears} عاماً.
              </p>
              
              {/* Quick ratings overview */}
              <div className="flex items-center gap-2 pt-1 font-sans">
                <div className="flex items-center gap-0.5 bg-amber-50 text-amber-700 font-bold px-2 py-0.5 rounded-lg border border-amber-100 text-xs">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>{avgOverall.toFixed(1)}</span>
                </div>
                <span className="text-slate-500 text-xs">من {doctorReviews.length} تقييم حقيقي وموثق</span>
              </div>
            </div>

            {/* Favorite Action */}
            <button
              onClick={() => onToggleFavorite(doctor.id)}
              className={`p-3 rounded-2xl border transition-all duration-200 cursor-pointer ${
                isFavorite
                  ? 'bg-rose-50 border-rose-100 text-rose-500'
                  : 'bg-white border-slate-200 text-slate-400 hover:text-rose-500'
              }`}
              id={`modal-fav-${doctor.id}`}
            >
              <Heart className={`w-5 h-5 ${isFavorite ? 'fill-rose-500' : ''}`} />
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-100 bg-slate-50/50 shrink-0">
          <button
            onClick={() => setActiveTab('details')}
            className={`flex-1 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'details'
                ? 'border-emerald-600 text-emerald-600 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
            }`}
          >
            تفاصيل العيادة والمواعيد
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`flex-1 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'reviews'
                ? 'border-emerald-600 text-emerald-600 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
            }`}
          >
            التقييمات وآراء المرضى ({doctorReviews.length})
          </button>
          <button
            onClick={() => setActiveTab('book')}
            className={`flex-1 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === 'book'
                ? 'border-emerald-600 text-emerald-600 bg-white animate-pulse'
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/50'
            }`}
          >
            احجز موعداً الآن
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-visible sm:overflow-y-auto p-5 sm:p-6" id="modal-content-body">
          
          {/* TAB 1: DETAILS */}
          {activeTab === 'details' && (
            <div className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Academic Qualifications & Bio */}
                <div className="space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 border-r-4 border-emerald-500 pr-2.5 mb-3 font-sans">
                      المؤهلات العلمية والزمالات
                    </h3>
                    <ul className="space-y-2 text-sm text-slate-600">
                      {doctor.qualifications.map((q, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Award className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{q}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 border-r-4 border-emerald-500 pr-2.5 mb-3 font-sans">
                      التخصصات الدقيقة
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {doctor.subSpecialties.map((sub, idx) => (
                        <span key={idx} className="bg-slate-100 text-slate-700 text-xs px-3 py-1 rounded-xl">
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 border-r-4 border-emerald-500 pr-2.5 mb-3 font-sans">
                      الخدمات والتشخيصات الطبية
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {doctor.services.map((serv, idx) => (
                        <span key={idx} className="bg-emerald-50/50 text-emerald-800 border border-emerald-100/50 text-xs px-3 py-1 rounded-xl">
                          ✓ {serv}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Working hours & Location */}
                <div className="space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 border-r-4 border-emerald-500 pr-2.5 mb-2.5 font-sans">
                      مواعيد العمل الأسبوعية
                    </h3>
                    <div className="border border-slate-100 rounded-2xl overflow-hidden text-xs text-slate-700 bg-slate-50">
                      {DAYS_ARABIC.map((day) => {
                        const h = doctor.workHours[day.key];
                        const isOff = !h || h.isOff;
                        return (
                          <div key={day.key} className="flex justify-between items-center px-4 py-2 border-b border-slate-100 last:border-0 hover:bg-white transition-colors">
                            <span className="font-bold text-slate-800">{day.name}</span>
                            {isOff ? (
                              <span className="text-rose-500 bg-rose-50 px-2 py-0.5 rounded-md font-semibold">إجازة</span>
                            ) : (
                              <span className="font-mono text-slate-600 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md">
                                {h.start} - {h.end}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Financial & Insurances */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                      <span className="text-slate-400 block mb-1">سعر كشف العيادة</span>
                      <strong className="text-base font-bold text-slate-800 font-sans">{doctor.fees ? `${doctor.fees} ج.م` : 'غير محدد'}</strong>
                    </div>
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                      <span className="text-slate-400 block mb-1">وسائل الدفع المقبولة</span>
                      <strong className="font-semibold text-slate-800">{doctor.paymentMethods.join(' ، ')}</strong>
                    </div>
                  </div>

                </div>

              </div>

              {/* Clinic address & Map */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xxs font-bold text-slate-400 uppercase tracking-wider block">العنوان بالتفصيل</span>
                  <p className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{doctor.address}</span>
                  </p>
                </div>
                
                <div className="flex gap-2 w-full sm:w-auto shrink-0">
                  <a
                    href={doctor.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-none text-center bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
                  >
                    رابط خرائط Google
                  </a>
                  {doctor.whatsapp && (
                    <a
                      href={`https://wa.me/${doctor.whatsapp}?text=مرحباً دكتور ${doctor.name}، أود الاستفسار عن كشف في عيادتكم`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 sm:flex-none text-center bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors"
                    >
                      واتساب العيادة
                    </a>
                  )}
                </div>
              </div>

              {/* Insurances details */}
              <div>
                <h3 className="text-base font-bold text-slate-900 border-r-4 border-emerald-500 pr-2.5 mb-3 font-sans">
                  التأمينات الطبية والنقابات المقبولة
                </h3>
                {doctor.acceptsInsurance && doctor.insurances.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {doctor.insurances.map((ins, idx) => (
                      <span key={idx} className="bg-sky-50 text-sky-800 border border-sky-100/50 text-xs px-3 py-1.5 rounded-xl">
                        ✦ {ins}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">العيادة لا تتعاقد مع شركات تأمين طبي حالياً. الدفع نقدي أو بالفيزا.</p>
                )}
              </div>

            </div>
          )}

          {/* TAB 2: REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              
              {/* Reviews analytics panel */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
                
                {/* Average overall */}
                <div className="text-center md:border-l border-slate-200/60 pb-4 md:pb-0">
                  <span className="text-sm text-slate-400 block mb-1">التقييم العام للعيادة</span>
                  <div className="text-4xl font-extrabold text-slate-900 font-mono mb-1">{avgOverall.toFixed(1)}</div>
                  <div className="flex justify-center gap-0.5 text-amber-500 mb-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < Math.round(avgOverall) ? 'fill-amber-500' : 'text-slate-300'}`} />
                    ))}
                  </div>
                  <span className="text-xs text-slate-500">من واقع {doctorReviews.length} زيارات مراجعة</span>
                </div>

                {/* Progress bars criteria */}
                <div className="space-y-2.5 text-xs text-slate-700">
                  
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>جودة الكشف والتشخيص</span>
                      <span className="font-bold text-slate-900">{avgDiagnosis} / 5</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(avgDiagnosis / 5) * 100}%` }}></div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>الالتزام بمواعيد الحجز</span>
                      <span className="font-bold text-slate-900">{avgPunctuality} / 5</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(avgPunctuality / 5) * 100}%` }}></div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>حسن الاستماع والتعامل</span>
                      <span className="font-bold text-slate-900">{avgBehavior} / 5</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(avgBehavior / 5) * 100}%` }}></div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>نظافة وتعقيم العيادة</span>
                      <span className="font-bold text-slate-900">{avgCleanliness} / 5</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(avgCleanliness / 5) * 100}%` }}></div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span>مدة الانتظار المقدرة</span>
                      <span className="font-bold text-slate-900">{avgWaitingTime} / 5</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(avgWaitingTime / 5) * 100}%` }}></div>
                    </div>
                  </div>

                </div>
              </div>

              {/* Reviews list */}
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-900 border-r-4 border-emerald-500 pr-2.5 font-sans">
                  مراجعات المرضى الأخيرة
                </h3>

                {doctorReviews.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6 bg-slate-50 rounded-xl">لا توجد مراجعات مضافة بعد. كن أول من يقيّم تجربته!</p>
                ) : (
                  <div className="space-y-3.5">
                    {doctorReviews.map((rev) => (
                      <div key={rev.id} className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xxs">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div>
                            <span className="text-sm font-bold text-slate-800">{rev.patientName}</span>
                            <span className="text-slate-400 text-xxs font-mono block mt-0.5">{rev.date}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="flex text-amber-500">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star key={i} className={`w-3 h-3 ${i < Math.round(rev.ratingOverall) ? 'fill-amber-500' : 'text-slate-200'}`} />
                              ))}
                            </div>
                            <span className="text-xs font-extrabold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-md">{rev.ratingOverall}</span>
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed font-sans">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <hr className="border-slate-100" />

              {/* Add review form */}
              <form onSubmit={handleReviewSubmit} className="bg-slate-50/70 border border-slate-100 p-5 rounded-2xl space-y-4">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-emerald-600" />
                  أضف مراجعتك الشخصية للعيادة
                </h4>

                {reviewSuccess ? (
                  <div className="bg-emerald-50 text-emerald-800 border border-emerald-100 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fadeIn">
                    <Check className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>تم حفظ تقييمك بنجاح ومزامنته فورياً مع خوارزميات المنصة الذكية!</span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Name input */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600 block">اسمك الرباعي أو المستعار</label>
                        <input
                          type="text"
                          required
                          value={patientName}
                          onChange={(e) => setPatientName(e.target.value)}
                          placeholder="مثال: يوسف محمود علي"
                          className="w-full text-right text-xs px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                        />
                      </div>

                      {/* Comment */}
                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-xs font-bold text-slate-600 block">تفاصيل تجربتك داخل العيادة</label>
                        <textarea
                          rows={2}
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="اكتب تعليقك هنا بكل أمانة لمساعدة المرضى الآخرين..."
                          className="w-full text-right text-xs p-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                        ></textarea>
                      </div>

                    </div>

                    {/* Criteria sliders */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-white p-4 rounded-xl border border-slate-100/80 text-xxs text-slate-600">
                      
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span>جودة الكشف:</span>
                          <span className="font-bold text-amber-600">{ratingDiagnosis} ★</span>
                        </div>
                        <input
                          type="range" min="1" max="5" value={ratingDiagnosis}
                          onChange={(e) => setRatingDiagnosis(parseInt(e.target.value))}
                          className="w-full accent-emerald-600 cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span>الالتزام بالمواعيد:</span>
                          <span className="font-bold text-amber-600">{ratingPunctuality} ★</span>
                        </div>
                        <input
                          type="range" min="1" max="5" value={ratingPunctuality}
                          onChange={(e) => setRatingPunctuality(parseInt(e.target.value))}
                          className="w-full accent-emerald-600 cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span>حسن التعامل:</span>
                          <span className="font-bold text-amber-600">{ratingBehavior} ★</span>
                        </div>
                        <input
                          type="range" min="1" max="5" value={ratingBehavior}
                          onChange={(e) => setRatingBehavior(parseInt(e.target.value))}
                          className="w-full accent-emerald-600 cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span>نظافة العيادة:</span>
                          <span className="font-bold text-amber-600">{ratingCleanliness} ★</span>
                        </div>
                        <input
                          type="range" min="1" max="5" value={ratingCleanliness}
                          onChange={(e) => setRatingCleanliness(parseInt(e.target.value))}
                          className="w-full accent-emerald-600 cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span>مدة الانتظار:</span>
                          <span className="font-bold text-amber-600">{ratingWaitingTime} ★</span>
                        </div>
                        <input
                          type="range" min="1" max="5" value={ratingWaitingTime}
                          onChange={(e) => setRatingWaitingTime(parseInt(e.target.value))}
                          className="w-full accent-emerald-600 cursor-pointer"
                        />
                      </div>

                    </div>

                    <button
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl transition-colors cursor-pointer"
                    >
                      إرسال التقييم الموثق
                    </button>
                  </div>
                )}

              </form>

            </div>
          )}

          {/* TAB 3: BOOK NOW */}
          {activeTab === 'book' && (
            <div className="space-y-6">
              
              <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-2xl flex items-start gap-3">
                <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs text-slate-700">
                  <h4 className="font-bold text-emerald-800">إرشادات الحجز المسبق المباشر</h4>
                  <p>الحجز عبر دليل الأطباء الذكي مجاني تماماً. سيتم تسجيل الكشف وتأكيده مع سكرتارية العيادة مباشرة وإرسال رسالة تذكير هاتفية قبل الموعد بـ ٢٤ ساعة.</p>
                </div>
              </div>

              {!currentUser ? (
                <PatientAuthView
                  onAuthSuccess={onAuthSuccess}
                  customMessage="🔒 يرجى تسجيل الدخول أو إنشاء حساب مريض جديد سريعاً لتتمكن من حجز موعدك الطبي بأمان وحماية خصوصية بياناتك وصندوق التكافل."
                />
              ) : bookingSuccess ? (
                <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl text-center space-y-3.5 animate-scaleUp">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <Check className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-slate-900">تم تسجيل حجزك المسبق بنجاح!</h4>
                    <p className="text-xs text-slate-500">كود الحجز: <span className="font-mono font-bold text-emerald-600">SDR-{Math.floor(1000 + Math.random() * 9000)}</span></p>
                    <p className="text-xs text-slate-600 max-w-sm mx-auto pt-1">
                      اسم المريض: <strong>{bookingName}</strong> <br />
                      طبيب المعالجة: <strong>{doctor.name}</strong> <br />
                      الموعد: <strong>{bookingDate} ({bookingSlot})</strong>
                    </p>
                    
                    {isCharityRequested && (
                      <div className="bg-emerald-50 text-emerald-800 text-[11px] p-2.5 rounded-xl border border-emerald-100 mt-2 space-y-1 text-right">
                        <span className="font-bold flex items-center gap-1">🌟 تم تفعيل دعم التكافل الاجتماعي للحالة بنجاح!</span>
                        <p className="text-[10px] text-slate-600">
                          - نوع الدعم: {charityDiscountType === 'full' ? 'خصم كامل (مجاني)' : charityDiscountType === 'half' ? 'خصم نصفي 50%' : 'تخفيض نسبي 25%'} <br />
                          - قيمة الخصم الممول: {
                            charityDiscountType === 'full' ? (doctor.fees || 0) : charityDiscountType === 'half' ? Math.round((doctor.fees || 0) / 2) : Math.round((doctor.fees || 0) * 0.25)
                          } ج.م <br />
                          - المبلغ النهائي المطلوب دفعه بالعيادة: <strong className="text-emerald-700">{
                            charityDiscountType === 'full' ? 0 : charityDiscountType === 'half' ? Math.round((doctor.fees || 0) / 2) : (doctor.fees || 0) - Math.round((doctor.fees || 0) * 0.25)
                          } ج.م</strong>
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="text-xxs text-amber-600 bg-amber-50 py-1.5 px-3 rounded-lg inline-block border border-amber-100">
                    يرجى الحضور قبل الموعد بـ ١٥ دقيقة لإنهاء إجراءات التسجيل في مكتب الاستقبال.
                  </div>
                  
                  {onNavigateToBookings && (
                    <div className="pt-2 animate-fadeIn">
                      <button
                        type="button"
                        onClick={onNavigateToBookings}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer shadow-sm shadow-emerald-600/10"
                      >
                        الذهاب لمتابعة جدول حجوزاتي الطبية
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    
                    {/* Patient Name */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 block">اسم المريض بالكامل</label>
                      <input
                        type="text"
                        required
                        value={bookingName}
                        onChange={(e) => setBookingName(e.target.value)}
                        placeholder="اكتب الاسم كما في بطاقة التأمين/الهوية"
                        className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    {/* Patient Phone */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 block">رقم الهاتف (واتساب لتلقي التأكيد)</label>
                      <input
                        type="tel"
                        required
                        value={bookingPhone}
                        onChange={(e) => setBookingPhone(e.target.value)}
                        placeholder="مثال: 01012345678"
                        className="w-full text-left px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-xs"
                      />
                    </div>

                    {/* Date picker */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 block flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        تاريخ الكشف المفضل
                      </label>
                      <input
                        type="date"
                        required
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
                      />
                    </div>

                    {/* Time slot picker */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 block flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        الفترة الزمنية الشاغرة
                      </label>
                      <select
                        required
                        value={bookingSlot}
                        onChange={(e) => setBookingSlot(e.target.value)}
                        className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
                      >
                        <option value="">اختر فترة الحجز...</option>
                        {availableSlots.map((slot, idx) => (
                          <option key={idx} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>

                  </div>

                  {/* Takaful/Charity Support Request */}
                  <div className="bg-emerald-50/40 border border-emerald-100 p-4 rounded-xl space-y-3">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isCharityRequested}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setIsCharityRequested(checked);
                          if (checked) {
                            setCharityDiscountType('half'); // default to half discount
                          } else {
                            setCharityDiscountType('none');
                          }
                        }}
                        className="w-4.5 h-4.5 text-emerald-600 rounded mt-0.5 focus:ring-emerald-500"
                      />
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-emerald-900 block">طلب تفعيل دعم صندوق التكافل الاجتماعي</span>
                        <p className="text-[10px] text-slate-500 leading-normal text-right">
                          هذا الخيار مخصص للحالات الإنسانية وغير القادرين على دفع سعر الكشف كاملاً. يتم تمويل الخصم من رصيد مساهمات الأطباء المتراكم.
                        </p>
                      </div>
                    </label>

                    {isCharityRequested && (
                      <div className="space-y-3 pt-1 border-t border-emerald-100/50 animate-fadeIn text-right">
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold text-slate-700 block">اختر فئة الدعم المناسبة لحالتك المادية:</label>
                          <div className="grid grid-cols-3 gap-2">
                            {[
                              { key: 'percentage', label: 'تخفيض نسبي 25%', desc: 'خصم ربع الكشف' },
                              { key: 'half', label: 'خصم نصفي 50%', desc: 'خصم نصف الكشف' },
                              { key: 'full', label: 'خصم كلي 100%', desc: 'كشف مجاني بالكامل' },
                            ].map(opt => (
                              <button
                                key={opt.key}
                                type="button"
                                onClick={() => setCharityDiscountType(opt.key as any)}
                                className={`p-2 rounded-lg border text-center transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                                  charityDiscountType === opt.key
                                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                <span className="text-xxs font-bold">{opt.label}</span>
                                <span className="text-[9px] opacity-80">{opt.desc}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Doctor specific charity balance details */}
                        <div className="bg-white/80 border border-emerald-100/50 p-2.5 rounded-lg text-xxs space-y-1 text-slate-600">
                          <div className="flex justify-between items-center">
                            <span>رصيد التكافل المتوفر لعيادة هذا الطبيب:</span>
                            <strong className="text-slate-800 font-sans">{doctor.charityBalance || 0} ج.م</strong>
                          </div>
                          
                          {/* Message based on covered amount */}
                          {(() => {
                            const fees = doctor.fees || 0;
                            let discountAmt = 0;
                            if (charityDiscountType === 'full') discountAmt = fees;
                            else if (charityDiscountType === 'half') discountAmt = Math.round(fees / 2);
                            else if (charityDiscountType === 'percentage') discountAmt = Math.round(fees * 0.25);
                            
                            const isCovered = (doctor.charityBalance || 0) >= discountAmt;
                            if (isCovered) {
                              return (
                                <p className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                                  <span>👍 رصيد الطبيب كافٍ ويغطي الخصم المطلب بالكامل من حسابه التكافلي الخاص.</span>
                                </p>
                              );
                            } else {
                              return (
                                <p className="text-[10px] text-amber-700 font-semibold flex items-center gap-1">
                                  <span>🤝 رصيد الطبيب غير كافٍ، وسيتم تغطية العجز ({discountAmt - (doctor.charityBalance || 0)} ج.م) تلقائياً من الصندوق المركزي للمنصة.</span>
                                </p>
                              );
                            }
                          })()}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Fees display with dynamic calculations */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100/80 space-y-1.5 text-xs text-right">
                    <div className="flex justify-between items-center text-slate-500">
                      <span>قيمة الكشف الأساسي بالعيادة:</span>
                      <span className="font-sans">{doctor.fees ? `${doctor.fees} ج.م` : 'غير محدد'}</span>
                    </div>

                    {isCharityRequested && charityDiscountType !== 'none' && (
                      <div className="flex justify-between items-center text-emerald-600 font-semibold">
                        <span>قيمة دعم صندوق التكافل الاجتماعي (-):</span>
                        <span className="font-sans text-right">
                          -{(() => {
                            const fees = doctor.fees || 0;
                            if (charityDiscountType === 'full') return fees;
                            if (charityDiscountType === 'half') return Math.round(fees / 2);
                            if (charityDiscountType === 'percentage') return Math.round(fees * 0.25);
                            return 0;
                          })()} ج.م
                        </span>
                      </div>
                    )}

                    <hr className="border-slate-200/60 my-1" />

                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-700">المبلغ النهائي المطلوب دفعه بالعيادة:</span>
                      <strong className="text-emerald-700 font-bold font-sans text-base">
                        {(() => {
                          const fees = doctor.fees || 0;
                          if (!isCharityRequested) return `${fees} ج.م`;
                          let discountAmt = 0;
                          if (charityDiscountType === 'full') discountAmt = fees;
                          else if (charityDiscountType === 'half') discountAmt = Math.round(fees / 2);
                          else if (charityDiscountType === 'percentage') discountAmt = Math.round(fees * 0.25);
                          return `${fees - discountAmt} ج.م`;
                        })()}
                      </strong>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3 rounded-xl transition-all shadow-md shadow-emerald-600/10 cursor-pointer"
                  >
                    تأكيد الحجز التلقائي فوراً
                  </button>

                </form>
              )}

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 border-t border-slate-100 px-5 py-4 shrink-0 flex items-center justify-between text-xxs text-slate-400 font-sans">
          <span>دليل الأطباء الذكي © 2026 • جميع الحقوق محفوظة</span>
          <span>خدمات رعاية صحية ذكية ومؤمنة بالكامل</span>
        </div>

      </div>
    </div>
  );
}
