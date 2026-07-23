import React, { useState, useEffect } from 'react';
import { Doctor, Review, Booking, FilterState, Patient } from './types';
import { INITIAL_DOCTORS, INITIAL_REVIEWS } from './data';
import Header from './components/Header';
import PatientAuthView from './components/PatientAuthView';
import FilterSidebar from './components/FilterSidebar';
import DoctorCard from './components/DoctorCard';
import DoctorProfileModal from './components/DoctorProfileModal';
import DoctorRegistration from './components/DoctorRegistration';
import FutureServices from './components/FutureServices';
import FavoritesView from './components/FavoritesView';
import BookingsView from './components/BookingsView';
import { SlidersHorizontal, Search, Check, Calendar, Heart, ShieldCheck, Activity, BrainCircuit } from 'lucide-react';

const INITIAL_FILTERS: FilterState = {
  searchQuery: '',
  governorate: '',
  city: '',
  area: '',
  specialty: '',
  day: '',
  shiftType: '',
  availableNow: false,
  workOnHolidays: false,
  homeVisits: false,
  onlineConsultation: false,
  minRating: 0,
  maxFees: 1000,
};

export default function App() {
  // Global States
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'search' | 'register' | 'future-lab' | 'favorites' | 'bookings'>('search');
  const [currentUser, setCurrentUser] = useState<Patient | null>(null);
  
  // Selected Doctor for detail modal
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  // Filters state
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);

  // Mobile filters overlay toggle
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Synchronous Load from LocalStorage
  useEffect(() => {
    const savedDocs = localStorage.getItem('sdr_doctors');
    const savedReviews = localStorage.getItem('sdr_reviews');
    const savedBookings = localStorage.getItem('sdr_bookings');
    const savedFavs = localStorage.getItem('sdr_favorites');
    const savedCurrentUser = localStorage.getItem('sdr_current_user');

    if (savedCurrentUser) {
      try {
        setCurrentUser(JSON.parse(savedCurrentUser));
      } catch (e) {
        console.error('Failed to parse current user from localStorage', e);
      }
    }

    if (savedDocs) {
      const parsed = JSON.parse(savedDocs) as Doctor[];
      const checked = parsed.map(d => ({
        ...d,
        monthlyContribution: d.monthlyContribution !== undefined ? d.monthlyContribution : 150,
        charityBalance: d.charityBalance !== undefined ? d.charityBalance : 150,
      }));
      setDoctors(checked);
    } else {
      const initialWithCharity = INITIAL_DOCTORS.map(d => ({
        ...d,
        monthlyContribution: 150,
        charityBalance: 150,
      }));
      setDoctors(initialWithCharity);
      localStorage.setItem('sdr_doctors', JSON.stringify(initialWithCharity));
    }

    if (savedReviews) setReviews(JSON.parse(savedReviews));
    else {
      setReviews(INITIAL_REVIEWS);
      localStorage.setItem('sdr_reviews', JSON.stringify(INITIAL_REVIEWS));
    }

    if (savedBookings) setBookings(JSON.parse(savedBookings));
    else setBookings([]);

    if (savedFavs) setFavoriteIds(JSON.parse(savedFavs));
  }, []);

  const handleAuthSuccess = (patient: Patient) => {
    setCurrentUser(patient);
    localStorage.setItem('sdr_current_user', JSON.stringify(patient));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('sdr_current_user');
    setActiveTab('search');
  };

  // Sync to LocalStorage on changes
  const saveDoctorsToStorage = (updatedDocs: Doctor[]) => {
    setDoctors(updatedDocs);
    localStorage.setItem('sdr_doctors', JSON.stringify(updatedDocs));
  };

  const saveReviewsToStorage = (updatedReviews: Review[]) => {
    setReviews(updatedReviews);
    localStorage.setItem('sdr_reviews', JSON.stringify(updatedReviews));
  };

  const saveBookingsToStorage = (updatedBookings: Booking[]) => {
    setBookings(updatedBookings);
    localStorage.setItem('sdr_bookings', JSON.stringify(updatedBookings));
  };

  const handleToggleFavorite = (id: string) => {
    let nextFavs: string[];
    if (favoriteIds.includes(id)) {
      nextFavs = favoriteIds.filter((favId) => favId !== id);
    } else {
      nextFavs = [...favoriteIds, id];
    }
    setFavoriteIds(nextFavs);
    localStorage.setItem('sdr_favorites', JSON.stringify(nextFavs));
  };

  const handleAddDoctor = (newDoc: Doctor) => {
    const updated = [newDoc, ...doctors];
    saveDoctorsToStorage(updated);
  };

  const handleUpdateDoctor = (updatedDoc: Doctor) => {
    const updated = doctors.map((d) => (d.id === updatedDoc.id ? updatedDoc : d));
    saveDoctorsToStorage(updated);
  };

  const handleAddReview = (newReviewData: Omit<Review, 'id' | 'date'>) => {
    const newReview: Review = {
      ...newReviewData,
      id: `rev-custom-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
    };

    const nextReviews = [newReview, ...reviews];
    saveReviewsToStorage(nextReviews);

    // Update Doctor's average rating and count
    const doctorReviews = nextReviews.filter((r) => r.doctorId === newReviewData.doctorId);
    const avgOverall = parseFloat(
      (doctorReviews.reduce((acc, r) => acc + r.ratingOverall, 0) / doctorReviews.length).toFixed(1)
    );

    const updatedDocs = doctors.map((d) => {
      if (d.id === newReviewData.doctorId) {
        return {
          ...d,
          rating: avgOverall,
          reviewsCount: doctorReviews.length,
        };
      }
      return d;
    });

    saveDoctorsToStorage(updatedDocs);

    // Sync current modal viewer if open
    if (selectedDoctor && selectedDoctor.id === newReviewData.doctorId) {
      setSelectedDoctor({
        ...selectedDoctor,
        rating: avgOverall,
        reviewsCount: doctorReviews.length,
      });
    }
  };

  const handleAddBooking = (newBookingData: Omit<Booking, 'id'>) => {
    const newBooking: Booking = {
      ...newBookingData,
      id: `book-${Date.now()}`,
    };
    saveBookingsToStorage([newBooking, ...bookings]);

    if (newBookingData.isCharitySupported && newBookingData.discountAmount) {
      const updatedDocs = doctors.map(d => {
        if (d.id === newBookingData.doctorId) {
          const currentBal = d.charityBalance || 0;
          return {
            ...d,
            charityBalance: Math.max(0, currentBal - (newBookingData.discountAmount || 0))
          };
        }
        return d;
      });
      saveDoctorsToStorage(updatedDocs);

      // Sync current modal viewer if open
      if (selectedDoctor && selectedDoctor.id === newBookingData.doctorId) {
        setSelectedDoctor(prev => {
          if (!prev) return null;
          return {
            ...prev,
            charityBalance: Math.max(0, (prev.charityBalance || 0) - (newBookingData.discountAmount || 0))
          };
        });
      }
    }
  };

  const handleCancelBooking = (bookingId: string) => {
    const updated = bookings.map(b => b.id === bookingId ? { ...b, status: 'cancelled' as const } : b);
    saveBookingsToStorage(updated);
  };

  const handleDeleteBooking = (bookingId: string) => {
    const updated = bookings.filter(b => b.id !== bookingId);
    saveBookingsToStorage(updated);
  };

  const handleClearAllBookings = () => {
    if (!currentUser) return;
    const updated = bookings.filter(b => 
      b.patientId !== currentUser.id && 
      b.patientPhone !== currentUser.phone &&
      b.patientName !== currentUser.name
    );
    saveBookingsToStorage(updated);
  };

  const handleClearCancelledBookings = () => {
    if (!currentUser) return;
    const updated = bookings.filter(b => {
      const isMine = b.patientId === currentUser.id || 
                     b.patientPhone === currentUser.phone ||
                     b.patientName === currentUser.name;
      return !(isMine && b.status === 'cancelled');
    });
    saveBookingsToStorage(updated);
  };

  // Advanced real-time Filtering Engine
  const filteredDoctors = doctors.filter((doc) => {
    // 1. Text Search
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      const matchName = doc.name.toLowerCase().includes(q);
      const matchSpecialty = doc.specialty.toLowerCase().includes(q);
      const matchSubSpecs = doc.subSpecialties.some((s) => s.toLowerCase().includes(q));
      const matchQuals = doc.qualifications.some((ql) => ql.toLowerCase().includes(q));
      if (!matchName && !matchSpecialty && !matchSubSpecs && !matchQuals) return false;
    }

    // 2. Specialty
    if (filters.specialty && doc.specialty !== filters.specialty) return false;

    // 3. Governorate
    if (filters.governorate && doc.governorate !== filters.governorate) return false;

    // 4. City
    if (filters.city && doc.city !== filters.city) return false;

    // 5. Area
    if (filters.area && doc.area !== filters.area) return false;

    // 6. Working Day
    if (filters.day) {
      const dayHours = doc.workHours[filters.day];
      if (!dayHours || dayHours.isOff) return false;
    }

    // 7. Work shift type
    if (filters.shiftType) {
      if (!doc.shiftTypes.includes(filters.shiftType as any)) return false;
    }

    // 8. Financial caps
    if (doc.fees !== undefined && doc.fees > filters.maxFees) return false;

    // 9. Ratings threshold
    if (doc.rating < filters.minRating) return false;

    // 10. Toggles (conveniences)
    if (filters.availableNow && !doc.availableNow) return false;
    if (filters.workOnHolidays && !doc.workOnHolidays) return false;
    if (filters.homeVisits && !doc.homeVisits) return false;
    if (filters.onlineConsultation && !doc.onlineConsultation) return false;

    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 font-sans flex flex-col selection:bg-emerald-600 selection:text-white pb-12" dir="rtl" id="app-root">
      
      {/* Dynamic Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          // Auto scroll to top on tab change
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        favoritesCount={favoriteIds.length}
        bookingsCount={bookings.length}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex-1" id="main-content-area">
        
        {/* TAB 1: SEARCH & FILTER PORTAL */}
        {activeTab === 'search' && (
          <div className="space-y-6">
            
            {/* Upper quick stats / search summary bar */}
            <div className="bg-white border border-slate-100 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xxs">
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-xs sm:text-sm text-slate-600">
                  تم تصفية <strong className="text-emerald-700 font-bold font-sans">{filteredDoctors.length}</strong> طبيباً متاحاً في محافظات جمهورية مصر حالياً.
                </span>
              </div>

              {/* Mobile Filter toggle */}
              <button
                onClick={() => setShowMobileFilters(!showMobileFilters)}
                className="md:hidden w-full sm:w-auto text-center px-4 py-2.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-100 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>{showMobileFilters ? 'إخفاء الفلاتر' : 'تصفية متقدمة (الموقع والأسعار)'}</span>
              </button>
            </div>

            {/* Grid Layout: Sidebar & Cards */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              
              {/* Sidebar Filters */}
              <div className={`md:col-span-4 ${showMobileFilters ? 'block' : 'hidden md:block'} space-y-4`}>
                <FilterSidebar
                  filters={filters}
                  setFilters={setFilters}
                  onReset={() => setFilters(INITIAL_FILTERS)}
                />
              </div>

              {/* Main Doctors Cards Listing */}
              <div className="md:col-span-8 space-y-4" id="doctors-listing-container">
                
                {filteredDoctors.length === 0 ? (
                  <div className="bg-white border border-slate-100 rounded-3xl p-12 text-center space-y-4 shadow-xxs">
                    <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                      <Search className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-slate-900 font-sans">لم نجد أي أطباء يطابقون خيارات الفلترة الحالية</h3>
                      <p className="text-xs text-slate-400 max-w-sm mx-auto">
                        حاول تغيير المحافظة أو تقليل قيمة الكشف أو إزالة كلمات البحث للوصول لنتائج طبية أوسع.
                      </p>
                    </div>
                    <button
                      onClick={() => setFilters(INITIAL_FILTERS)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs"
                    >
                      عرض جميع الأطباء بالمنصة
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredDoctors.map((doc) => (
                      <DoctorCard
                        key={doc.id}
                        doctor={doc}
                        onViewProfile={(d) => setSelectedDoctor(d)}
                        isFavorite={favoriteIds.includes(doc.id)}
                        onToggleFavorite={handleToggleFavorite}
                        onBookNow={(d) => {
                          setSelectedDoctor(d);
                          // We want to open the profile and switch immediately to the booking tab!
                          // This is done via delay or we can pass a callback
                        }}
                      />
                    ))}
                  </div>
                )}

              </div>

            </div>

          </div>
        )}

        {/* TAB 2: PORTAL FOR DOCTORS (JOIN & UPDATE) */}
        {activeTab === 'register' && (
          <DoctorRegistration
            doctors={doctors}
            onAddDoctor={handleAddDoctor}
            onUpdateDoctor={handleUpdateDoctor}
          />
        )}

        {/* TAB 3: FUTURE SERVICES LAB */}
        {activeTab === 'future-lab' && <FutureServices />}

        {/* TAB 4: FAVORITES */}
        {activeTab === 'favorites' && (
          <FavoritesView
            favoriteIds={favoriteIds}
            doctors={doctors}
            onViewProfile={(d) => setSelectedDoctor(d)}
            onToggleFavorite={handleToggleFavorite}
            onBookNow={(d) => setSelectedDoctor(d)}
            onBackToSearch={() => setActiveTab('search')}
          />
        )}

        {/* TAB 5: BOOKINGS */}
        {activeTab === 'bookings' && (
          !currentUser ? (
            <div className="max-w-2xl mx-auto py-8">
              <PatientAuthView
                onAuthSuccess={handleAuthSuccess}
                customMessage="🔒 يرجى تسجيل الدخول أو إنشاء حساب مريض جديد للوصول إلى حجوزاتك الطبية الخاصة بأمان وخصوصية تامة."
              />
            </div>
          ) : (
            <BookingsView
              bookings={bookings.filter(b => 
                b.patientId === currentUser.id || 
                b.patientPhone === currentUser.phone ||
                b.patientName === currentUser.name
              )}
              doctors={doctors}
              onCancelBooking={handleCancelBooking}
              onDeleteBooking={handleDeleteBooking}
              onClearAllBookings={handleClearAllBookings}
              onClearCancelledBookings={handleClearCancelledBookings}
              onBackToSearch={() => setActiveTab('search')}
            />
          )
        )}

      </main>

      {/* Profile and Interaction Modal */}
      {selectedDoctor && (
        <DoctorProfileModal
          doctor={selectedDoctor}
          reviews={reviews}
          onClose={() => setSelectedDoctor(null)}
          onAddReview={handleAddReview}
          onAddBooking={handleAddBooking}
          isFavorite={favoriteIds.includes(selectedDoctor.id)}
          onToggleFavorite={handleToggleFavorite}
          onNavigateToBookings={() => {
            setActiveTab('bookings');
            setSelectedDoctor(null);
          }}
          currentUser={currentUser}
          onAuthSuccess={handleAuthSuccess}
        />
      )}

    </div>
  );
}
