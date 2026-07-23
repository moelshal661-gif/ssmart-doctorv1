import React, { useState } from 'react';
import { Booking, Doctor } from '../types';
import { Calendar, Clock, User, Phone, CheckCircle, AlertTriangle, XCircle, Search, ExternalLink, Trash2, Eraser } from 'lucide-react';

interface BookingsViewProps {
  bookings: Booking[];
  doctors: Doctor[];
  onCancelBooking: (id: string) => void;
  onDeleteBooking: (id: string) => void;
  onClearAllBookings: () => void;
  onClearCancelledBookings: () => void;
  onBackToSearch: () => void;
}

export default function BookingsView({ 
  bookings, 
  doctors, 
  onCancelBooking, 
  onDeleteBooking,
  onClearAllBookings,
  onClearCancelledBookings,
  onBackToSearch 
}: BookingsViewProps) {
  const [showClearConfirm, setShowClearConfirm] = useState<'none' | 'all' | 'cancelled'>('none');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  // Find doctor for each booking
  const getBookingDoctor = (doctorId: string): Doctor | undefined => {
    return doctors.find(d => d.id === doctorId);
  };

  const statusBadges = {
    pending: {
      text: 'قيد الانتظار',
      classes: 'bg-amber-50 text-amber-700 border-amber-100',
      icon: <Clock className="w-3.5 h-3.5 text-amber-500" />
    },
    confirmed: {
      text: 'مؤكد ومحجوز',
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      icon: <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
    },
    cancelled: {
      text: 'ملغي',
      classes: 'bg-rose-50 text-rose-700 border-rose-100',
      icon: <XCircle className="w-3.5 h-3.5 text-rose-500" />
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto" id="bookings-view-container">
      
      {/* View Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-sans">جدول حجوزاتي الطبية المباشرة</h2>
          <p className="text-xs text-slate-500 mt-1">
            تابع حالة مواعيدك الطبية المحجوزة وتواصل مع عيادات الأطباء لتأكيد الكشف وتجهيز الملف الطبي.
          </p>
        </div>
        
        <button
          onClick={onBackToSearch}
          className="text-xs font-bold bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 shrink-0"
        >
          <Search className="w-4 h-4 text-slate-400" />
          <span>ابحث عن طبيب جديد</span>
        </button>
      </div>

      {bookings.length === 0 ? (
        /* Empty State */
        <div className="bg-white border border-slate-100 rounded-3xl p-12 text-center space-y-4 shadow-xxs animate-fadeIn">
          <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto">
            <Calendar className="w-8 h-8 text-emerald-600" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 font-sans">لم تقم بإجراء أي حجوزات طبية بعد</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              يمكنك اختيار الطبيب المناسب من قائمة التخصصات وحجز موعد كشف فوري في ثوانٍ معدودة.
            </p>
          </div>
          <button
            onClick={onBackToSearch}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
          >
            استعراض الأطباء المتاحين الآن
          </button>
        </div>
      ) : (
        /* Bookings List */
        <div className="space-y-4">
          
          {/* Cleanup Options Panel */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Eraser className="w-4 h-4 text-emerald-600" />
                <span>أدوات تنظيف وإدارة سجل الحجوزات</span>
              </h3>
              <p className="text-xxs text-slate-500">
                يمكنك مسح الحجوزات الملغية لتنظيف واجهة السجل (مسح جزئي) أو تفريغ جميع سجلات الحجوزات نهائياً (مسح كلي).
              </p>
            </div>
            
            <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
              {/* Wipe Cancelled Bookings */}
              <button
                onClick={() => setShowClearConfirm('cancelled')}
                className="text-xxs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100/80 border border-amber-200 px-3.5 py-2.5 rounded-xl cursor-pointer transition-all flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5 text-amber-500" />
                <span>تنظيف الملغية فقط (جزئي)</span>
              </button>

              {/* Wipe All Bookings */}
              <button
                onClick={() => setShowClearConfirm('all')}
                className="text-xxs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3.5 py-2.5 rounded-xl cursor-pointer transition-all flex items-center gap-1"
              >
                <Eraser className="w-3.5 h-3.5 text-rose-500" />
                <span>مسح السجل بالكامل (كلي)</span>
              </button>
            </div>
          </div>

          {/* Confirmations Panel */}
          {showClearConfirm !== 'none' && (
            <div className="bg-amber-50/40 border border-amber-200 rounded-2xl p-4 space-y-3 animate-scaleUp">
              <div className="flex items-start gap-2.5 text-xs text-amber-800">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-bold">هل أنت متأكد من رغبتك في حذف الحجوزات نهائياً؟</h4>
                  <p className="text-xxs opacity-90">
                    {showClearConfirm === 'all' 
                      ? 'سيؤدي هذا إلى مسح كافة سجلات الحجوزات المعروضة بشكل كامل ولا يمكن استعادتها بعد الحذف.'
                      : 'سيتم مسح الحجوزات التي تم إلغاؤها فقط من السجل لتنظيف مساحتك.'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 justify-end">
                <button
                  onClick={() => setShowClearConfirm('none')}
                  className="bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xxs font-bold px-3.5 py-2 rounded-lg cursor-pointer"
                >
                  تراجع إلغاء
                </button>
                <button
                  onClick={() => {
                    if (showClearConfirm === 'all') {
                      onClearAllBookings();
                    } else {
                      onClearCancelledBookings();
                    }
                    setShowClearConfirm('none');
                  }}
                  className="bg-rose-600 hover:bg-rose-700 text-white text-xxs font-bold px-3.5 py-2 rounded-lg cursor-pointer"
                >
                  تأكيد المسح النهائي
                </button>
              </div>
            </div>
          )}

          {bookings.map((booking) => {
            const doc = getBookingDoctor(booking.doctorId);
            const badge = statusBadges[booking.status] || statusBadges.pending;

            return (
              <div
                key={booking.id}
                className="bg-white rounded-2xl border border-slate-100 hover:border-emerald-100/50 shadow-xxs p-4 sm:p-5 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center transition-all animate-fadeIn"
              >
                {/* Doctor and Booking Main Info */}
                <div className="flex items-start gap-4 flex-1">
                  {doc?.photo && (
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-100 shrink-0">
                      <img src={doc.photo} alt={doc.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                  )}
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-bold text-slate-900">{doc?.name || 'طبيب غير معروف'}</h3>
                      <span className="text-xxs font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                        {doc?.specialty}
                      </span>
                      <span className={`text-xxs font-bold border px-2 py-0.5 rounded-md flex items-center gap-1 ${badge.classes}`}>
                        {badge.icon}
                        <span>{badge.text}</span>
                      </span>
                      {booking.isCharitySupported && (
                        <span className="text-xxs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md flex items-center gap-1 animate-pulse">
                          <span>🌟 دعم التكافل الاجتماعي</span>
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-600 pb-2">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>تاريخ الحجز: <strong className="text-slate-800 font-bold">{booking.date}</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>فترة العمل/الوقت: <strong className="text-slate-800 font-bold">{booking.timeSlot}</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <User className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>اسم المريض: <span className="text-slate-700">{booking.patientName}</span></span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>هاتف الاتصال: <span className="text-slate-700 font-mono">{booking.patientPhone}</span></span>
                      </div>
                    </div>

                    {booking.isCharitySupported ? (
                      <div className="bg-emerald-50/50 border border-emerald-100/60 rounded-xl p-3 text-xxs text-emerald-800 space-y-1 max-w-md">
                        <div className="flex justify-between items-center opacity-85">
                          <span>قيمة الكشف الأساسي بالعيادة:</span>
                          <span className="font-sans line-through">{(doc?.fees || 0)} ج.م</span>
                        </div>
                        <div className="flex justify-between items-center font-bold">
                          <span>خصم التكافل الممول ({booking.charityDiscountType === 'full' ? '100%' : booking.charityDiscountType === 'half' ? '50%' : '25%'}):</span>
                          <span>-{booking.discountAmount || 0} ج.م</span>
                        </div>
                        <hr className="border-emerald-100/40" />
                        <div className="flex justify-between items-center font-extrabold text-xs">
                          <span>المبلغ المطلوب دفعه في العيادة:</span>
                          <span className="text-emerald-700 font-sans">{booking.finalFees !== undefined ? booking.finalFees : (doc?.fees || 0) - (booking.discountAmount || 0)} ج.م</span>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 px-3 text-xxs flex justify-between items-center text-slate-600 max-w-md">
                        <span>المبلغ المستحق بالعيادة عند الكشف:</span>
                        <strong className="text-slate-800 font-extrabold font-sans">{(doc?.fees || 0)} ج.م</strong>
                      </div>
                    )}
                  </div>
                </div>

                {/* Booking Action Buttons */}
                <div className="w-full md:w-auto flex flex-row md:flex-col gap-2 shrink-0 pt-3 md:pt-0 border-t md:border-0 border-slate-100">
                  {doc && doc.whatsapp && (
                    <a
                      href={`https://wa.me/${doc.whatsapp}?text=مرحباً دكتور ${doc.name}، أنا محجوز كشف باسم ${booking.patientName} يوم ${booking.date} فترة ${booking.timeSlot}. أود تأكيد الحجز وإرسال تفاصيل الحالة.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 md:flex-none text-center px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>تأكيد الحجز عبر واتساب</span>
                    </a>
                  )}

                  {booking.status !== 'cancelled' && (
                    <button
                      onClick={() => onCancelBooking(booking.id)}
                      className="flex-1 md:flex-none text-center px-4 py-2 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-xl transition-all cursor-pointer"
                    >
                      إلغاء الحجز
                    </button>
                  )}

                  {confirmDeleteId === booking.id ? (
                    <div className="flex flex-col gap-1.5 border border-rose-200 bg-rose-50/50 p-2 rounded-xl text-center">
                      <span className="text-[10px] text-rose-800 font-bold">تأكيد حذف الحجز نهائياً؟</span>
                      <div className="flex gap-1.5 justify-center">
                        <button
                          onClick={() => {
                            onDeleteBooking(booking.id);
                            setConfirmDeleteId(null);
                          }}
                          className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] px-2.5 py-1 rounded-md cursor-pointer shrink-0"
                        >
                          نعم، احذف
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-[10px] px-2.5 py-1 rounded-md cursor-pointer shrink-0"
                        >
                          تراجع
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(booking.id)}
                      className="flex-1 md:flex-none text-center px-4 py-2 text-xs font-bold text-slate-500 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                      title="مسح هذا الحجز نهائياً من السجل"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>حذف نهائي</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
