import React, { useState, useEffect } from 'react';
import { GOVERNORATES, SPECIALTIES, DAYS_ARABIC } from '../data';
import { FilterState } from '../types';
import { Search, MapPin, Stethoscope, SlidersHorizontal, ShieldAlert, CheckCircle, Calendar, Clock, DollarSign, Star, RefreshCw } from 'lucide-react';

interface FilterSidebarProps {
  filters: FilterState;
  setFilters: (filters: FilterState) => void;
  onReset: () => void;
}

export default function FilterSidebar({ filters, setFilters, onReset }: FilterSidebarProps) {
  const [selectedGovObj, setSelectedGovObj] = useState<any>(null);
  const [selectedCityObj, setSelectedCityObj] = useState<any>(null);

  // Sync internal Governorate and City helpers on outer filter change
  useEffect(() => {
    if (filters.governorate) {
      const gov = GOVERNORATES.find(g => g.name === filters.governorate);
      setSelectedGovObj(gov || null);
      
      if (filters.city && gov) {
        const cityObj = gov.cities.find(c => c.name === filters.city);
        setSelectedCityObj(cityObj || null);
      } else {
        setSelectedCityObj(null);
      }
    } else {
      setSelectedGovObj(null);
      setSelectedCityObj(null);
    }
  }, [filters.governorate, filters.city]);

  const handleGovChange = (govName: string) => {
    if (!govName) {
      setFilters({ ...filters, governorate: '', city: '', area: '' });
      setSelectedGovObj(null);
      setSelectedCityObj(null);
    } else {
      const gov = GOVERNORATES.find(g => g.name === govName);
      setSelectedGovObj(gov);
      setSelectedCityObj(null);
      setFilters({ ...filters, governorate: govName, city: '', area: '' });
    }
  };

  const handleCityChange = (cityName: string) => {
    if (!cityName) {
      setFilters({ ...filters, city: '', area: '' });
      setSelectedCityObj(null);
    } else {
      const cityObj = selectedGovObj?.cities.find((c: any) => c.name === cityName);
      setSelectedCityObj(cityObj);
      setFilters({ ...filters, city: cityName, area: '' });
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 md:p-6" id="filter-sidebar">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100" id="filter-header">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-emerald-600" />
          <h2 className="text-lg font-bold text-slate-900 font-sans">تصفية النتائج الذكية</h2>
        </div>
        <button
          onClick={onReset}
          className="text-xs font-semibold text-rose-500 hover:text-rose-600 flex items-center gap-1 bg-rose-50 hover:bg-rose-100/75 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
          id="btn-reset-filters"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>إعادة ضبط</span>
        </button>
      </div>

      <div className="space-y-5" id="filter-form">
        
        {/* Text Search */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5 text-slate-400" />
            البحث عن طبيب
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="ابحث باسم الطبيب، التخصص الدقيق..."
              value={filters.searchQuery}
              onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
              className="w-full text-right px-3 py-2.5 pl-9 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-sans"
              id="filter-search-input"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Specialty Filter */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Stethoscope className="w-3.5 h-3.5 text-slate-400" />
            التخصص الطبي
          </label>
          <select
            value={filters.specialty}
            onChange={(e) => setFilters({ ...filters, specialty: e.target.value })}
            className="w-full text-right px-3 py-2.5 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer font-sans"
            id="filter-specialty-select"
          >
            <option value="">كل التخصصات الطبية</option>
            {SPECIALTIES.map((spec) => (
              <option key={spec.id} value={spec.name}>
                {spec.name}
              </option>
            ))}
          </select>
        </div>

        {/* Governorate Filter */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            المحافظة
          </label>
          <select
            value={filters.governorate}
            onChange={(e) => handleGovChange(e.target.value)}
            className="w-full text-right px-3 py-2.5 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer font-sans"
            id="filter-gov-select"
          >
            <option value="">اختر المحافظة...</option>
            {GOVERNORATES.map((gov) => (
              <option key={gov.id} value={gov.name}>
                {gov.name}
              </option>
            ))}
          </select>
        </div>

        {/* City Filter (Conditional) */}
        {filters.governorate && (
          <div className="space-y-1.5 animate-fadeIn">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-500" />
              المدينة / المركز
            </label>
            <select
              value={filters.city}
              onChange={(e) => handleCityChange(e.target.value)}
              className="w-full text-right px-3 py-2.5 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer font-sans"
              id="filter-city-select"
            >
              <option value="">كل المدن والفرعيات...</option>
              {selectedGovObj?.cities.map((city: any) => (
                <option key={city.id} value={city.name}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Area Filter (Conditional) */}
        {filters.city && selectedCityObj && (
          <div className="space-y-1.5 animate-fadeIn">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-teal-500" />
              المنطقة بالتفصيل
            </label>
            <select
              value={filters.area}
              onChange={(e) => setFilters({ ...filters, area: e.target.value })}
              className="w-full text-right px-3 py-2.5 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer font-sans"
              id="filter-area-select"
            >
              <option value="">كل المناطق المجاورة...</option>
              {selectedCityObj.areas.map((areaStr: string, index: number) => (
                <option key={index} value={areaStr}>
                  {areaStr}
                </option>
              ))}
            </select>
          </div>
        )}

        <hr className="border-slate-100" />

        {/* Work Day Filter */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            يوم العمل المفضل
          </label>
          <select
            value={filters.day}
            onChange={(e) => setFilters({ ...filters, day: e.target.value })}
            className="w-full text-right px-3 py-2.5 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer font-sans"
            id="filter-day-select"
          >
            <option value="">أي يوم بالأسبوع</option>
            {DAYS_ARABIC.map((day) => (
              <option key={day.key} value={day.key}>
                {day.name}
              </option>
            ))}
          </select>
        </div>

        {/* Work Shift Filter */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            فترة العمل
          </label>
          <select
            value={filters.shiftType}
            onChange={(e) => setFilters({ ...filters, shiftType: e.target.value })}
            className="w-full text-right px-3 py-2.5 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer font-sans"
            id="filter-shift-select"
          >
            <option value="">كل الفترات والمواعيد</option>
            <option value="morning">صباحي</option>
            <option value="evening">مسائي</option>
            <option value="emergency">حالات الطوارئ</option>
            <option value="24h">٢٤ ساعة مستمر</option>
          </select>
        </div>

        <hr className="border-slate-100" />

        {/* Fee range filter */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs font-bold text-slate-700">
            <span className="flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-slate-400" />
              الحد الأقصى للكشف
            </span>
            <span className="text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-100/50">
              {filters.maxFees === 1000 ? 'بلا حد أقصى' : `${filters.maxFees} ج.م`}
            </span>
          </div>
          <input
            type="range"
            min="100"
            max="1000"
            step="50"
            value={filters.maxFees}
            onChange={(e) => setFilters({ ...filters, maxFees: parseInt(e.target.value) })}
            className="w-full accent-emerald-600 cursor-pointer h-1.5 bg-slate-100 rounded-lg appearance-none"
            id="filter-fees-range"
          />
          <div className="flex justify-between text-xxs text-slate-400 font-mono">
            <span>١٠٠ ج.م</span>
            <span>٥٠٠ ج.م</span>
            <span>١٠٠٠ ج.م+</span>
          </div>
        </div>

        {/* Minimum rating filter */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-slate-400" />
            تقييم المرضى الأدنى
          </label>
          <div className="flex gap-1.5" id="rating-stars-filters">
            {[0, 3, 4, 4.5].map((stars) => (
              <button
                key={stars}
                type="button"
                onClick={() => setFilters({ ...filters, minRating: stars })}
                className={`flex-1 py-1.5 px-1 text-center rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  filters.minRating === stars
                    ? 'bg-amber-500 border-amber-500 text-white shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {stars === 0 ? 'الكل' : `${stars} ★`}
              </button>
            ))}
          </div>
        </div>

        <hr className="border-slate-100" />

        {/* Checkbox Quick Filters */}
        <div className="space-y-3" id="quick-toggles">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            خيارات وتسهيلات إضافية
          </label>

          <label className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors border border-transparent hover:border-slate-100/50">
            <span className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              متاح الآن للكشف والاتصال
            </span>
            <input
              type="checkbox"
              checked={filters.availableNow}
              onChange={(e) => setFilters({ ...filters, availableNow: e.target.checked })}
              className="w-4.5 h-4.5 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 focus:ring-offset-0 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors border border-transparent hover:border-slate-100/50">
            <span className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-slate-400" />
              العمل أيام الجمعة والعطلات
            </span>
            <input
              type="checkbox"
              checked={filters.workOnHolidays}
              onChange={(e) => setFilters({ ...filters, workOnHolidays: e.target.checked })}
              className="w-4.5 h-4.5 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 focus:ring-offset-0 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors border border-transparent hover:border-slate-100/50">
            <span className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-slate-400" />
              يقدم زيارة منزلية (عيادة متنقلة)
            </span>
            <input
              type="checkbox"
              checked={filters.homeVisits}
              onChange={(e) => setFilters({ ...filters, homeVisits: e.target.checked })}
              className="w-4.5 h-4.5 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 focus:ring-offset-0 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors border border-transparent hover:border-slate-100/50">
            <span className="text-sm font-medium text-slate-700 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-slate-400" />
              استشارات طبيّة أونلاين
            </span>
            <input
              type="checkbox"
              checked={filters.onlineConsultation}
              onChange={(e) => setFilters({ ...filters, onlineConsultation: e.target.checked })}
              className="w-4.5 h-4.5 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 focus:ring-offset-0 cursor-pointer"
            />
          </label>
        </div>

      </div>
    </div>
  );
}
