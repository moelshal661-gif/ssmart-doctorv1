export interface WorkDayHours {
  start: string;
  end: string;
  isOff: boolean;
}

export interface Doctor {
  id: string;
  name: string; // الاسم الرباعي
  specialty: string; // التخصص الرئيسي
  subSpecialties: string[]; // التخصصات الدقيقة
  degree: string; // الدرجة العلمية (أستاذ، استشاري، أخصائي)
  qualifications: string[]; // المؤهلات العلمية والزمالات
  university: string; // الجامعة
  gradYear: number; // سنة التخرج
  experienceYears: number; // سنوات الخبرة
  governorate: string; // المحافظة
  city: string; // المدينة
  area: string; // المنطقة
  address: string; // العنوان بالتفصيل
  mapUrl: string; // رابط الخريطة (أو إحداثيات افتراضية)
  phones: string[]; // أرقام الهاتف
  whatsapp: string; // رقم الواتساب للاتصال المباشر
  workHours: {
    [key: string]: WorkDayHours; // السبت إلى الجمعة
  };
  shiftTypes: ('morning' | 'evening' | 'emergency' | '24h')[]; // فترات العمل
  availableNow: boolean; // متاح الآن
  workOnHolidays: boolean; // يعمل الجمعة والعطلات
  homeVisits: boolean; // زيارة منزلية
  onlineConsultation: boolean; // استشارة أونلاين
  photo: string; // صورة الطبيب أو العيادة
  services: string[]; // الخدمات الطبية المقدمة
  fees?: number; // قيمة الكشف (اختياري)
  paymentMethods: string[]; // وسائل الدفع المقبولة
  acceptsInsurance: boolean; // يقبل التأمينات
  insurances: string[]; // شركات التأمين المقبولة
  rating: number; // متوسط التقييم الكلي
  reviewsCount: number; // عدد التقييمات
  isVerified: boolean; // طبيب معتمد وموثق
  dailyStatus?: 'active' | 'traveling' | 'sick' | 'unavailable' | 'custom'; // الحالة اليومية للطبيب
  dailyStatusCustomText?: string; // نص الحالة المخصصة في حال تم اختيار أخرى
  monthlyContribution?: number; // قيمة الاشتراك الشهري الرمزي للتكافل
  charityBalance?: number; // رصيد الطبيب للتكافل المتبقي للشهر الحالي
}

export interface Review {
  id: string;
  doctorId: string;
  patientName: string;
  date: string;
  ratingDiagnosis: number; // جودة الكشف
  ratingPunctuality: number; // الالتزام بالمواعيد
  ratingBehavior: number; // حسن التعامل
  ratingCleanliness: number; // نظافة العيادة
  ratingWaitingTime: number; // مدة الانتظار
  ratingOverall: number; // التقييم العام
  comment: string;
}

export interface Booking {
  id: string;
  doctorId: string;
  patientId?: string; // ربط الحجز بـ معرف المريض المسجل
  patientName: string;
  patientPhone: string;
  date: string;
  timeSlot: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  isCharitySupported?: boolean;
  charityDiscountType?: 'none' | 'full' | 'half' | 'percentage';
  discountAmount?: number;
  finalFees?: number;
}

export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
  createdAt: string;
}

export interface FilterState {
  searchQuery: string;
  governorate: string;
  city: string;
  area: string;
  specialty: string;
  day: string;
  shiftType: string;
  availableNow: boolean;
  workOnHolidays: boolean;
  homeVisits: boolean;
  onlineConsultation: boolean;
  minRating: number;
  maxFees: number;
}
