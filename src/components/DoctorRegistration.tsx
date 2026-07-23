import React, { useState, useEffect, FormEvent } from 'react';
import { Doctor, WorkDayHours } from '../types';
import { GOVERNORATES, SPECIALTIES, INSURANCE_COMPANIES, DAYS_ARABIC } from '../data';
import { UserPlus, Settings, Check, Sparkles, MapPin, DollarSign, Calendar, Clock, Image, FileText, Phone } from 'lucide-react';

interface DoctorRegistrationProps {
  doctors: Doctor[];
  onAddDoctor: (doctor: Doctor) => void;
  onUpdateDoctor: (doctor: Doctor) => void;
}

export default function DoctorRegistration({ doctors, onAddDoctor, onUpdateDoctor }: DoctorRegistrationProps) {
  // Mode: 'register' (new doctor) or 'edit' (edit existing doctor)
  const [mode, setMode] = useState<'register' | 'edit'>('register');
  const [selectedDoctorId, setSelectedDoctorId] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState(SPECIALTIES[0].name);
  const [subSpecialtiesInput, setSubSpecialtiesInput] = useState('');
  const [degree, setDegree] = useState('استشاري أول');
  const [qualificationsInput, setQualificationsInput] = useState('');
  const [university, setUniversity] = useState('جامعة القاهرة');
  const [gradYear, setGradYear] = useState(2005);
  const [experienceYears, setExperienceYears] = useState(15);
  const [governorate, setGovernorate] = useState('القاهرة');
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [phone1, setPhone1] = useState('');
  const [phone2, setPhone2] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [fees, setFees] = useState(300);
  const [homeVisits, setHomeVisits] = useState(false);
  const [onlineConsultation, setOnlineConsultation] = useState(false);
  const [workOnHolidays, setWorkOnHolidays] = useState(false);
  const [availableNow, setAvailableNow] = useState(true);
  
  // Daily Status States
  const [dailyStatus, setDailyStatus] = useState<'active' | 'traveling' | 'sick' | 'unavailable' | 'custom'>('active');
  const [dailyStatusCustomText, setDailyStatusCustomText] = useState('');
  
  // Charity states
  const [monthlyContribution, setMonthlyContribution] = useState(150);
  const [charityBalance, setCharityBalance] = useState(150);
  const [topUpAmount, setTopUpAmount] = useState('');
  
  // Insurances selection
  const [selectedInsurances, setSelectedInsurances] = useState<string[]>([]);
  
  // Custom Preset Photos
  const presetPhotos = [
    { name: 'طبيب رجل (١)', url: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=600' },
    { name: 'طبيبة امرأة (٢)', url: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=600' },
    { name: 'طبيب رجل (٣)', url: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=600' },
    { name: 'طبيبة امرأة (٤)', url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=600' },
  ];
  const [selectedPhoto, setSelectedPhoto] = useState(presetPhotos[0].url);
  const [customUploadedPhoto, setCustomUploadedPhoto] = useState<string | null>(null);

  // Day Work hours state
  const [workHours, setWorkHours] = useState<{ [key: string]: WorkDayHours }>({
    saturday: { start: '14:00', end: '20:00', isOff: false },
    sunday: { start: '14:00', end: '20:00', isOff: false },
    monday: { start: '14:00', end: '20:00', isOff: false },
    tuesday: { start: '14:00', end: '20:00', isOff: false },
    wednesday: { start: '14:00', end: '20:00', isOff: false },
    thursday: { start: '14:00', end: '20:00', isOff: false },
    friday: { start: '00:00', end: '00:00', isOff: true },
  });

  const [successMsg, setSuccessMsg] = useState('');

  // Dynamic Lists for Add New / Custom Option Capabilities
  const [specialtiesList, setSpecialtiesList] = useState<string[]>(SPECIALTIES.map(s => s.name));
  const [governoratesList, setGovernoratesList] = useState<string[]>(GOVERNORATES.map(g => g.name));
  const [citiesList, setCitiesList] = useState<string[]>([]);
  const [degreesList, setDegreesList] = useState<string[]>([
    'أستاذ دكتور ورئيس القسم',
    'أستاذ مساعد دكتور',
    'استشاري أول',
    'استشاري',
    'أخصائي أول',
    'أخصائي'
  ]);
  const [insurancesList, setInsurancesList] = useState<string[]>(INSURANCE_COMPANIES);

  // Inline inputs for adding new custom elements
  const [newSpecialty, setNewSpecialty] = useState('');
  const [showAddSpecialty, setShowAddSpecialty] = useState(false);

  const [newDegree, setNewDegree] = useState('');
  const [showAddDegree, setShowAddDegree] = useState(false);

  const [newGovernorate, setNewGovernorate] = useState('');
  const [showAddGovernorate, setShowAddGovernorate] = useState(false);

  const [newCity, setNewCity] = useState('');
  const [showAddCity, setShowAddCity] = useState(false);

  const [newInsurance, setNewInsurance] = useState('');

  // Sync cities dropdown when governorate changes
  useEffect(() => {
    const activeGovObj = GOVERNORATES.find(g => g.name === governorate);
    if (activeGovObj) {
      const defaultCities = activeGovObj.cities.map(c => c.name);
      setCitiesList(defaultCities);
      // Auto select first city if current city isn't in this governorate's cities list
      if (defaultCities.length > 0 && !defaultCities.includes(city)) {
        setCity(defaultCities[0]);
      }
    } else {
      // Custom governorate may not have predefined cities. Let them enter custom cities.
      setCitiesList([]);
    }
  }, [governorate]);

  // Handle Loading Doctor for Edit
  useEffect(() => {
    if (mode === 'edit' && selectedDoctorId) {
      const doc = doctors.find(d => d.id === selectedDoctorId);
      if (doc) {
        setName(doc.name);
        
        // Ensure their specialty is in specialtiesList
        if (doc.specialty && !specialtiesList.includes(doc.specialty)) {
          setSpecialtiesList(prev => [...prev, doc.specialty]);
        }
        setSpecialty(doc.specialty);
        
        setSubSpecialtiesInput(doc.subSpecialties.join(', '));
        
        // Ensure their degree is in degreesList
        if (doc.degree && !degreesList.includes(doc.degree)) {
          setDegreesList(prev => [...prev, doc.degree]);
        }
        setDegree(doc.degree);
        
        setQualificationsInput(doc.qualifications.join(', '));
        setUniversity(doc.university);
        setGradYear(doc.gradYear);
        setExperienceYears(doc.experienceYears);
        
        // Ensure their governorate is in governoratesList
        if (doc.governorate && !governoratesList.includes(doc.governorate)) {
          setGovernoratesList(prev => [...prev, doc.governorate]);
        }
        setGovernorate(doc.governorate);

        // Ensure their city is in citiesList
        setCitiesList(prev => {
          if (doc.city && !prev.includes(doc.city)) {
            return [...prev, doc.city];
          }
          return prev;
        });
        setCity(doc.city);
        
        setArea(doc.area);
        setAddress(doc.address);
        setPhone1(doc.phones[0] || '');
        setPhone2(doc.phones[1] || '');
        setWhatsapp(doc.whatsapp.replace('20', '')); // Strip country code for edit form
        setFees(doc.fees || 0);
        setHomeVisits(doc.homeVisits);
        setOnlineConsultation(doc.onlineConsultation);
        setWorkOnHolidays(doc.workOnHolidays);
        setAvailableNow(doc.availableNow);
        
        // Ensure their insurances are in insurancesList
        doc.insurances.forEach(ins => {
          if (!insurancesList.includes(ins)) {
            setInsurancesList(prev => [...prev, ins]);
          }
        });
        setSelectedInsurances(doc.insurances);
        
        setSelectedPhoto(doc.photo);
        const isPreset = presetPhotos.some(p => p.url === doc.photo);
        if (!isPreset && doc.photo) {
          setCustomUploadedPhoto(doc.photo);
        } else {
          setCustomUploadedPhoto(null);
        }
        setWorkHours(doc.workHours);

        // Load daily status
        setDailyStatus(doc.dailyStatus || 'active');
        setDailyStatusCustomText(doc.dailyStatusCustomText || '');

        // Load charity states
        setMonthlyContribution(doc.monthlyContribution !== undefined ? doc.monthlyContribution : 150);
        setCharityBalance(doc.charityBalance !== undefined ? doc.charityBalance : 150);
      }
    } else {
      // Clear for register
      resetForm();
    }
  }, [mode, selectedDoctorId]);

  const resetForm = () => {
    setName('');
    setSubSpecialtiesInput('');
    setQualificationsInput('');
    setAddress('');
    setPhone1('');
    setPhone2('');
    setWhatsapp('');
    setFees(300);
    setHomeVisits(false);
    setOnlineConsultation(false);
    setWorkOnHolidays(false);
    setAvailableNow(true);
    setSelectedInsurances([]);
    setSelectedDoctorId('');
    setDailyStatus('active');
    setDailyStatusCustomText('');
    setMonthlyContribution(150);
    setCharityBalance(150);
    setCustomUploadedPhoto(null);
  };

  const handleInsuranceToggle = (ins: string) => {
    if (selectedInsurances.includes(ins)) {
      setSelectedInsurances(selectedInsurances.filter(i => i !== ins));
    } else {
      setSelectedInsurances([...selectedInsurances, ins]);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (limit to 5MB for safety)
      if (file.size > 5 * 1024 * 1024) {
        alert('حجم الصورة كبير جداً، يرجى اختيار صورة أصغر من 5 ميجابايت.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          setCustomUploadedPhoto(result);
          setSelectedPhoto(result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Inline functions to add custom elements on the fly
  const handleAddNewSpecialty = () => {
    const val = newSpecialty.trim();
    if (val && !specialtiesList.includes(val)) {
      setSpecialtiesList(prev => [...prev, val]);
      setSpecialty(val);
      setNewSpecialty('');
      setShowAddSpecialty(false);
    }
  };

  const handleAddNewDegree = () => {
    const val = newDegree.trim();
    if (val && !degreesList.includes(val)) {
      setDegreesList(prev => [...prev, val]);
      setDegree(val);
      setNewDegree('');
      setShowAddDegree(false);
    }
  };

  const handleAddNewGovernorate = () => {
    const val = newGovernorate.trim();
    if (val && !governoratesList.includes(val)) {
      setGovernoratesList(prev => [...prev, val]);
      setGovernorate(val);
      setNewGovernorate('');
      setShowAddGovernorate(false);
    }
  };

  const handleAddNewCity = () => {
    const val = newCity.trim();
    if (val) {
      setCitiesList(prev => {
        if (!prev.includes(val)) {
          return [...prev, val];
        }
        return prev;
      });
      setCity(val);
      setNewCity('');
      setShowAddCity(false);
    }
  };

  const handleAddNewInsurance = () => {
    const val = newInsurance.trim();
    if (val) {
      if (!insurancesList.includes(val)) {
        setInsurancesList(prev => [...prev, val]);
      }
      if (!selectedInsurances.includes(val)) {
        setSelectedInsurances(prev => [...prev, val]);
      }
      setNewInsurance('');
    }
  };

  const handleHourChange = (dayKey: string, field: 'start' | 'end' | 'isOff', value: any) => {
    setWorkHours(prev => ({
      ...prev,
      [dayKey]: {
        ...prev[dayKey],
        [field]: value
      }
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const subSpecialties = subSpecialtiesInput.split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const qualifications = qualificationsInput.split(',')
      .map(q => q.trim())
      .filter(q => q.length > 0);

    const formattedWhatsapp = whatsapp ? `20${whatsapp.replace(/\D/g, '')}` : '201000000000';

    const targetDoc: Doctor = {
      id: mode === 'edit' ? selectedDoctorId : `doc-custom-${Date.now()}`,
      name,
      specialty,
      subSpecialties: subSpecialties.length > 0 ? subSpecialties : ['كشف عام وتحديد المشاكل'],
      degree,
      qualifications: qualifications.length > 0 ? qualifications : [`بكالوريوس الطب والجراحة - ${university}`],
      university,
      gradYear,
      experienceYears,
      governorate,
      city,
      area: area || city,
      address,
      mapUrl: 'https://maps.google.com/?q=30.0444,31.2357', // default Cairo coordinates
      phones: [phone1, phone2].filter(p => p.length > 0),
      whatsapp: formattedWhatsapp,
      workHours,
      shiftTypes: ['evening', 'morning'],
      availableNow,
      workOnHolidays,
      homeVisits,
      onlineConsultation,
      photo: selectedPhoto,
      services: subSpecialties.map(s => `علاج ${s}`),
      fees,
      paymentMethods: ['نقداً', 'محافظ إلكترونية', 'بطاقات الدفع'],
      acceptsInsurance: selectedInsurances.length > 0,
      insurances: selectedInsurances,
      rating: mode === 'edit' ? (doctors.find(d => d.id === selectedDoctorId)?.rating || 4.9) : 5.0,
      reviewsCount: mode === 'edit' ? (doctors.find(d => d.id === selectedDoctorId)?.reviewsCount || 1) : 0,
      isVerified: true,
      dailyStatus,
      dailyStatusCustomText: dailyStatus === 'custom' ? dailyStatusCustomText : '',
      monthlyContribution,
      charityBalance,
    };

    if (mode === 'edit') {
      onUpdateDoctor(targetDoc);
      setSuccessMsg('تم تحديث بيانات العيادة بنجاح ومزامنتها على الخادم!');
    } else {
      onAddDoctor(targetDoc);
      setSuccessMsg('أهلاً بك يا دكتور! تم تسجيل عيادتكم بنجاح ومراجعتها واعتمادها فوراً للنشر على الدليل.');
    }

    // Scroll back to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    setTimeout(() => {
      setSuccessMsg('');
      if (mode === 'register') {
        resetForm();
      }
    }, 4000);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8 space-y-8 max-w-4xl mx-auto" dir="rtl" id="doctor-portal-view">
      
      {/* Upper Mode Switcher Banner */}
      <div className="bg-slate-50 p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-slate-900 font-sans flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500 animate-pulse shrink-0" />
            بوابة الأطباء الإلكترونية الذكية
          </h2>
          <p className="text-xs text-slate-500">
            يمكنك التسجيل الذاتي كشريك طبيب جديد أو إدارة وتعديل مواعيدك وأسعار الكشف الخاصة بك فوراً.
          </p>
        </div>

        <div className="flex bg-white p-1 rounded-xl border border-slate-100 shrink-0">
          <button
            onClick={() => setMode('register')}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              mode === 'register' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>تسجيل طبيب جديد</span>
          </button>
          <button
            onClick={() => setMode('edit')}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              mode === 'edit' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>تحديث بياناتي</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-4 rounded-2xl text-xs font-bold flex items-start gap-3 animate-fadeIn">
          <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <p>{successMsg}</p>
        </div>
      )}

      {/* Selector dropdown for Edit mode */}
      {mode === 'edit' && (
        <div className="space-y-1.5 bg-slate-50/50 p-4 rounded-xl border border-slate-100 animate-fadeIn">
          <label className="text-xs font-bold text-slate-700 block">اختر الطبيب المسجل لتحديث بياناته:</label>
          <select
            value={selectedDoctorId}
            onChange={(e) => setSelectedDoctorId(e.target.value)}
            className="w-full text-right text-xs px-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 cursor-pointer"
          >
            <option value="">-- اختر طبيباً من القائمة --</option>
            {doctors.map(d => (
              <option key={d.id} value={d.id}>{d.name} ({d.specialty})</option>
            ))}
          </select>
        </div>
      )}

      {/* MAIN FORM */}
      {(mode === 'register' || selectedDoctorId) && (
        <form onSubmit={handleSubmit} className="space-y-6 animate-fadeIn">
          
          {/* Section 1: Professional Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 border-r-4 border-emerald-500 pr-2.5 flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-600" />
              ١. البيانات الأساسية والدرجات العلمية
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">الاسم الرباعي للطبيب (مع اللقب)</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: أ.د. سمير محمد عبد اللطيف"
                  className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center mb-0.5">
                  <label className="text-xs font-bold text-slate-600 block">التخصص الطبي الرئيسي</label>
                  <button
                    type="button"
                    onClick={() => setShowAddSpecialty(!showAddSpecialty)}
                    className="text-[10px] text-emerald-600 hover:underline font-bold cursor-pointer"
                  >
                    {showAddSpecialty ? 'إلغاء' : '+ إضافة تخصص مخصص'}
                  </button>
                </div>
                {showAddSpecialty ? (
                  <div className="flex gap-2 animate-fadeIn">
                    <input
                      type="text"
                      value={newSpecialty}
                      onChange={(e) => setNewSpecialty(e.target.value)}
                      placeholder="اكتب التخصص الطبي الجديد..."
                      className="flex-1 text-right text-xs px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddNewSpecialty}
                      className="bg-emerald-600 text-white text-xs px-3 py-2 rounded-xl font-bold hover:bg-emerald-700 cursor-pointer shrink-0"
                    >
                      إضافة
                    </button>
                  </div>
                ) : (
                  <select
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none cursor-pointer"
                  >
                    {specialtiesList.map(specName => (
                      <option key={specName} value={specName}>{specName}</option>
                    ))}
                  </select>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center mb-0.5">
                  <label className="text-xs font-bold text-slate-600 block">الدرجة الطبية</label>
                  <button
                    type="button"
                    onClick={() => setShowAddDegree(!showAddDegree)}
                    className="text-[10px] text-emerald-600 hover:underline font-bold cursor-pointer"
                  >
                    {showAddDegree ? 'إلغاء' : '+ إضافة درجة جديدة'}
                  </button>
                </div>
                {showAddDegree ? (
                  <div className="flex gap-2 animate-fadeIn">
                    <input
                      type="text"
                      value={newDegree}
                      onChange={(e) => setNewDegree(e.target.value)}
                      placeholder="اكتب الدرجة الطبية الجديدة..."
                      className="flex-1 text-right text-xs px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddNewDegree}
                      className="bg-emerald-600 text-white text-xs px-3 py-2 rounded-xl font-bold hover:bg-emerald-700 cursor-pointer shrink-0"
                    >
                      إضافة
                    </button>
                  </div>
                ) : (
                  <select
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none cursor-pointer"
                  >
                    {degreesList.map(deg => (
                      <option key={deg} value={deg}>{deg}</option>
                    ))}
                  </select>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">جامعة التخرج</label>
                <input
                  type="text"
                  required
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  placeholder="مثال: جامعة القاهرة"
                  className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">سنة التخرج</label>
                <input
                  type="number"
                  required
                  value={gradYear}
                  onChange={(e) => setGradYear(parseInt(e.target.value))}
                  className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">سنوات الخبرة الفعلية</label>
                <input
                  type="number"
                  required
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(parseInt(e.target.value))}
                  className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-bold text-slate-600 block">التخصصات الدقيقة (افصل بينها بفاصلة)</label>
                <input
                  type="text"
                  value={subSpecialtiesInput}
                  onChange={(e) => setSubSpecialtiesInput(e.target.value)}
                  placeholder="مثال: قسطرة الشرايين، جراحة قلب مفتوح، تعديل الصمامات"
                  className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-xs font-bold text-slate-600 block">المؤهلات والزمالات الأكاديمية (افصل بينها بفاصلة)</label>
                <input
                  type="text"
                  value={qualificationsInput}
                  onChange={(e) => setQualificationsInput(e.target.value)}
                  placeholder="مثال: دكتوراه القلب والأوعية الدموية - قصر العيني، زمالة الكلية البريطانية للأطباء"
                  className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                />
              </div>

            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 2: Contact, Location & Address */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 border-r-4 border-emerald-500 pr-2.5 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              ٢. الموقع الجغرافي وتفاصيل الاتصال بالعيادة
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              <div className="space-y-1">
                <div className="flex justify-between items-center mb-0.5">
                  <label className="text-xs font-bold text-slate-600 block">المحافظة</label>
                  <button
                    type="button"
                    onClick={() => setShowAddGovernorate(!showAddGovernorate)}
                    className="text-[10px] text-emerald-600 hover:underline font-bold cursor-pointer"
                  >
                    {showAddGovernorate ? 'إلغاء' : '+ إضافة جديدة'}
                  </button>
                </div>
                {showAddGovernorate ? (
                  <div className="flex gap-2 animate-fadeIn">
                    <input
                      type="text"
                      value={newGovernorate}
                      onChange={(e) => setNewGovernorate(e.target.value)}
                      placeholder="اكتب المحافظة..."
                      className="flex-1 text-right text-xs px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddNewGovernorate}
                      className="bg-emerald-600 text-white text-xs px-3 py-2 rounded-xl font-bold hover:bg-emerald-700 cursor-pointer shrink-0"
                    >
                      إضافة
                    </button>
                  </div>
                ) : (
                  <select
                    value={governorate}
                    onChange={(e) => setGovernorate(e.target.value)}
                    className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white cursor-pointer"
                  >
                    {governoratesList.map(gov => (
                      <option key={gov} value={gov}>{gov}</option>
                    ))}
                  </select>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center mb-0.5">
                  <label className="text-xs font-bold text-slate-600 block">المدينة / المركز</label>
                  <button
                    type="button"
                    onClick={() => setShowAddCity(!showAddCity)}
                    className="text-[10px] text-emerald-600 hover:underline font-bold cursor-pointer"
                  >
                    {showAddCity ? 'إلغاء' : '+ إضافة جديدة'}
                  </button>
                </div>
                {showAddCity ? (
                  <div className="flex gap-2 animate-fadeIn">
                    <input
                      type="text"
                      value={newCity}
                      onChange={(e) => setNewCity(e.target.value)}
                      placeholder="اكتب المدينة..."
                      className="flex-1 text-right text-xs px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddNewCity}
                      className="bg-emerald-600 text-white text-xs px-3 py-2 rounded-xl font-bold hover:bg-emerald-700 cursor-pointer shrink-0"
                    >
                      إضافة
                    </button>
                  </div>
                ) : (
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white cursor-pointer"
                  >
                    {citiesList.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">المنطقة السكنية</label>
                <input
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="مثال: الكوربة"
                  className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                />
              </div>

              <div className="space-y-1 sm:col-span-3">
                <label className="text-xs font-bold text-slate-600 block">العنوان الدقيق والتفصيلي للعيادة</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="مثال: ٢٤ شارع الأهرام، بجوار البنك الأهلي، الدور الثالث - مصر الجديدة"
                  className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">هاتف العيادة الأرضي/المحمول</label>
                <input
                  type="tel"
                  required
                  value={phone1}
                  onChange={(e) => setPhone1(e.target.value)}
                  placeholder="مثال: 01001234567"
                  className="w-full text-left text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">هاتف العيادة البديل (اختياري)</label>
                <input
                  type="tel"
                  value={phone2}
                  onChange={(e) => setPhone2(e.target.value)}
                  placeholder="مثال: 0226548792"
                  className="w-full text-left text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">رقم واتساب المباشر للاتصال (بدون 02 أو كود مصر)</label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="مثال: 1002345678"
                    className="w-full text-left pl-3 pr-14 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white text-xs font-mono"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-mono text-xs pointer-events-none">+20</span>
                </div>
              </div>

            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 3: Fees & Options */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 border-r-4 border-emerald-500 pr-2.5 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              ٣. التسعير وتفاصيل الخدمات التكميلية
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">قيمة الكشف بالعيادة (ج.م)</label>
                <input
                  type="number"
                  required
                  value={fees}
                  onChange={(e) => setFees(parseInt(e.target.value))}
                  className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                />
              </div>

              {/* Enhanced custom uploaded / preset photo block */}
              <div className="space-y-2 sm:col-span-2 bg-slate-50/50 border border-slate-100 p-4 rounded-2xl">
                <label className="text-xs font-bold text-slate-700 block">الصورة الشخصية لبروفايل الطبيب</label>
                <div className="flex flex-col md:flex-row items-center gap-5">
                  {/* Selected Photo Live Preview */}
                  <div className="relative w-24 h-24 rounded-full border-4 border-white shadow-md overflow-hidden bg-slate-100 shrink-0">
                    <img
                      src={selectedPhoto || presetPhotos[0].url}
                      alt="بروفايل الطبيب"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute bottom-0 inset-x-0 bg-slate-900/40 text-white text-[9px] text-center py-0.5">
                      معاينة الحساب
                    </div>
                  </div>

                  <div className="flex-1 space-y-3.5 w-full">
                    {/* Presets and custom uploaded photo list */}
                    <div className="space-y-1.5">
                      <span className="text-xxs font-bold text-slate-500 block">اختر من النماذج الجاهزة أو قم برفع صورتك:</span>
                      <div className="flex flex-wrap gap-2">
                        {presetPhotos.map((photo, index) => (
                          <button
                            key={index}
                            type="button"
                            onClick={() => setSelectedPhoto(photo.url)}
                            className={`relative w-12 h-12 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                              selectedPhoto === photo.url ? 'border-emerald-600 scale-105 shadow-xs' : 'border-slate-200/80 hover:border-slate-300'
                            }`}
                            title={photo.name}
                          >
                            <img src={photo.url} alt={photo.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            {selectedPhoto === photo.url && (
                              <div className="absolute inset-0 bg-emerald-600/20 flex items-center justify-center text-white">
                                <Check className="w-4 h-4 bg-emerald-600 rounded-full p-0.5" />
                              </div>
                            )}
                          </button>
                        ))}

                        {/* Show custom uploaded photo in presets list if exists */}
                        {customUploadedPhoto && (
                          <button
                            type="button"
                            onClick={() => setSelectedPhoto(customUploadedPhoto)}
                            className={`relative w-12 h-12 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                              selectedPhoto === customUploadedPhoto ? 'border-emerald-600 scale-105 shadow-xs' : 'border-slate-200/80 hover:border-slate-300'
                            }`}
                            title="صورتك المرفوعة"
                          >
                            <img src={customUploadedPhoto} alt="الصورة المرفوعة" className="w-full h-full object-cover animate-fadeIn" />
                            {selectedPhoto === customUploadedPhoto && (
                              <div className="absolute inset-0 bg-emerald-600/20 flex items-center justify-center text-white">
                                <Check className="w-4 h-4 bg-emerald-600 rounded-full p-0.5" />
                              </div>
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* File Upload Trigger */}
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="relative flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-3.5 py-2 rounded-xl text-xxs font-bold cursor-pointer transition-all shadow-2xs">
                        <Image className="w-3.5 h-3.5 text-emerald-600" />
                        <span>تحميل صورة من الهاتف أو الملفات</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                      </label>
                      {customUploadedPhoto && (
                        <button
                          type="button"
                          onClick={() => {
                            setCustomUploadedPhoto(null);
                            if (selectedPhoto === customUploadedPhoto) {
                              setSelectedPhoto(presetPhotos[0].url);
                            }
                          }}
                          className="text-xxs font-bold text-rose-600 hover:text-rose-700 hover:underline cursor-pointer"
                        >
                          حذف الصورة المرفوعة
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Daily Status Section */}
            <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></span>
                  تحديث حالة الطبيب اليومية الاستثنائية:
                </span>
                <span className="text-[10px] text-amber-700">لتنبيه المرضى في حال السفر أو المرض الطارئ</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { key: 'active', label: 'يعمل كالمعتاد' },
                  { key: 'traveling', label: 'مسافر حالياً' },
                  { key: 'sick', label: 'إجازة مرضية' },
                  { key: 'unavailable', label: 'غير متاح اليوم' },
                  { key: 'custom', label: 'حالة مخصصة...' },
                ].map(opt => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setDailyStatus(opt.key as any)}
                    className={`px-3 py-2 text-xxs font-bold rounded-lg border transition-all text-center cursor-pointer ${
                      dailyStatus === opt.key
                        ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {dailyStatus === 'custom' && (
                <div className="animate-fadeIn">
                  <input
                    type="text"
                    required
                    value={dailyStatusCustomText}
                    onChange={(e) => setDailyStatusCustomText(e.target.value)}
                    placeholder="اكتب الحالة الحالية للطبيب (مثال: الطبيب في مؤتمر طبي خارج البلاد وسيعود يوم السبت)"
                    className="w-full text-right text-xs px-3 py-2.5 bg-white border border-amber-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>
              )}
            </div>

            {/* Social Takaful & Charity Fund Panel */}
            <div className="bg-emerald-50/30 border border-emerald-100 rounded-xl p-4 space-y-3.5">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
                  صندوق التكافل الطبي ودعم المرضى غير القادرين:
                </span>
                <span className="text-[10px] text-emerald-700">مبادرة اجتماعية تعاونية لدعم المرضى</span>
              </div>
              
              <p className="text-[11px] text-slate-500 leading-relaxed">
                تعتمد المبادرة على اقتطاع مبلغ رمزي شهري من اشتراك الأطباء لتكوين صندوق تكافل مركزي. 
                يمكن للمرضى غير القادرين طلب دعم كلي أو جزئي للكشف، ويتم سحب مبلغ الدعم مباشرة من الرصيد المتوفر هنا.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">المساهمة الشهرية الرمزية (ج.م)</label>
                  <div className="flex gap-1.5">
                    {[50, 100, 150, 300].map(val => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          setMonthlyContribution(val);
                          if (mode === 'register') {
                            setCharityBalance(val);
                          }
                        }}
                        className={`flex-1 py-1.5 text-xxs font-bold rounded-lg border transition-all cursor-pointer ${
                          monthlyContribution === val
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {val} ج.م
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">رصيد التكافل الحالي لعيادتك</label>
                  <div className="flex items-center justify-between bg-white border border-slate-200 px-3 py-2 rounded-xl">
                    <span className="text-xs text-slate-500">المتبقي للشهر الحالي:</span>
                    <strong className="text-emerald-700 font-sans text-sm font-bold">{charityBalance} ج.م</strong>
                  </div>
                </div>
              </div>

              <div className="bg-white/80 border border-emerald-100/60 p-3 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="space-y-0.5">
                  <span className="text-xxs font-bold text-emerald-800 block">هل تود التبرع برصيد إضافي داعم؟</span>
                  <p className="text-[10px] text-slate-400">يمكنك المساهمة بمبلغ إضافي لخدمة حالات أكثر خارج مبلغ الاشتراك الشهري.</p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto shrink-0">
                  <input
                    type="number"
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    placeholder="مبلغ إضافي..."
                    className="w-24 text-center text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white text-right font-sans"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = parseInt(topUpAmount);
                      if (val && val > 0) {
                        setCharityBalance(prev => prev + val);
                        setTopUpAmount('');
                        alert(`تم إضافة ${val} ج.م بنجاح إلى رصيد عيادتك الخيري! سيتم حفظها عند الضغط على تأكيد وحفظ التغييرات بالأسفل.`);
                      }
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xxs font-bold px-3 py-1.5 rounded-lg cursor-pointer shrink-0"
                  >
                    إضافة الرصيد
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl text-xs text-slate-700">
              
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={availableNow}
                  onChange={(e) => setAvailableNow(e.target.checked)}
                  className="w-4.5 h-4.5 text-emerald-600 rounded"
                />
                <span>متاح الآن للكشف</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={homeVisits}
                  onChange={(e) => setHomeVisits(e.target.checked)}
                  className="w-4.5 h-4.5 text-emerald-600 rounded"
                />
                <span>يقدم زيارة منزلية</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlineConsultation}
                  onChange={(e) => setOnlineConsultation(e.target.checked)}
                  className="w-4.5 h-4.5 text-emerald-600 rounded"
                />
                <span>استشارة أونلاين</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={workOnHolidays}
                  onChange={(e) => setWorkOnHolidays(e.target.checked)}
                  className="w-4.5 h-4.5 text-emerald-600 rounded"
                />
                <span>يعمل أيام العطلات والجمعة</span>
              </label>

            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 4: Work schedule */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 border-r-4 border-emerald-500 pr-2.5 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-600" />
              ٤. تحديد أوقات ومواعيد العمل الأسبوعية بالتفصيل
            </h3>

            <div className="border border-slate-100 rounded-2xl overflow-hidden text-xs text-slate-700 bg-slate-50">
              <div className="grid grid-cols-4 bg-slate-100 px-4 py-2 font-bold border-b border-slate-200">
                <span>اليوم</span>
                <span className="text-center">الحالة</span>
                <span className="text-center">من (الساعة)</span>
                <span className="text-center">إلى (الساعة)</span>
              </div>
              {DAYS_ARABIC.map(day => {
                const h = workHours[day.key] || { start: '14:00', end: '20:00', isOff: false };
                return (
                  <div key={day.key} className="grid grid-cols-4 items-center px-4 py-2 border-b border-slate-100 last:border-0 hover:bg-white transition-colors">
                    <span className="font-bold text-slate-800">{day.name}</span>
                    <div className="text-center">
                      <select
                        value={h.isOff ? 'off' : 'on'}
                        onChange={(e) => handleHourChange(day.key, 'isOff', e.target.value === 'off')}
                        className="text-xxs px-1.5 py-1 bg-white border border-slate-200 rounded-lg cursor-pointer"
                      >
                        <option value="on">يعمل</option>
                        <option value="off">إجازة</option>
                      </select>
                    </div>
                    <div className="text-center">
                      <input
                        type="text"
                        disabled={h.isOff}
                        value={h.start}
                        onChange={(e) => handleHourChange(day.key, 'start', e.target.value)}
                        className="w-16 text-center text-xxs px-1.5 py-1 bg-white border border-slate-200 rounded-lg disabled:bg-slate-100 disabled:text-slate-400 font-mono"
                      />
                    </div>
                    <div className="text-center">
                      <input
                        type="text"
                        disabled={h.isOff}
                        value={h.end}
                        onChange={(e) => handleHourChange(day.key, 'end', e.target.value)}
                        className="w-16 text-center text-xxs px-1.5 py-1 bg-white border border-slate-200 rounded-lg disabled:bg-slate-100 disabled:text-slate-400 font-mono"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 5: Insurance companies */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 border-r-4 border-emerald-500 pr-2.5 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-600" />
              ٥. الجهات الطبية والنقابات والتأمينات المقبولة بالعيادة
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {insurancesList.map(ins => {
                const isSelected = selectedInsurances.includes(ins);
                return (
                  <button
                    key={ins}
                    type="button"
                    onClick={() => handleInsuranceToggle(ins)}
                    className={`text-right p-3 rounded-xl border text-xxs font-bold transition-all flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900 shadow-xxs'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{ins}</span>
                    {isSelected ? (
                      <span className="w-4.5 h-4.5 bg-emerald-600 text-white rounded-full flex items-center justify-center text-[10px] shrink-0">✓</span>
                    ) : (
                      <span className="w-4.5 h-4.5 border border-slate-200 rounded-full shrink-0"></span>
                    )}
                  </button>
                );
              })}
              {/* Custom Add Insurance option inline */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 flex gap-1.5 items-center">
                <input
                  type="text"
                  value={newInsurance}
                  onChange={(e) => setNewInsurance(e.target.value)}
                  placeholder="شركة تأمين/نقابة أخرى..."
                  className="flex-1 bg-white border border-slate-200 text-xxs px-2 py-1.5 rounded-lg focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddNewInsurance}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xxs font-bold px-3 py-1.5 rounded-lg cursor-pointer shrink-0"
                >
                  إضافة
                </button>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-4 flex gap-3">
            <button
              type="submit"
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3 rounded-2xl transition-all shadow-md shadow-emerald-600/10 cursor-pointer text-center"
            >
              {mode === 'edit' ? 'حفظ التعديلات فورياً' : 'تقديم طلب الانضمام والاعتماد المباشر'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-2xl transition-all cursor-pointer"
            >
              مسح الاستمارة
            </button>
          </div>

        </form>
      )}

    </div>
  );
}
