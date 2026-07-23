import React, { useState, ChangeEvent } from 'react';
import { Sparkles, FileText, Map, ShieldAlert, Heart, Mic, Pill, Activity, User, Search, RefreshCw, Eye, ArrowLeft, Upload, Check, ChevronRight } from 'lucide-react';

interface PharmacyLab {
  id: string;
  name: string;
  type: 'pharmacy' | 'lab' | 'scan' | 'physio' | 'nurse' | 'hospital';
  typeName: string;
  address: string;
  phone: string;
  city: string;
  area: string;
  is24h: boolean;
}

export default function FutureServices() {
  // Current lab module selected
  const [activeModule, setActiveModule] = useState<'prescription' | 'directory' | 'wallet' | 'voice'>('prescription');

  // Directory search filters
  const [dirType, setDirType] = useState<string>('all');
  const [dirCity, setDirCity] = useState<string>('all');

  // Medical Wallet state
  const [patientName, setPatientName] = useState('');
  const [bloodType, setBloodType] = useState('O+');
  const [allergies, setAllergies] = useState('');
  const [chronicDiseases, setChronicDiseases] = useState('');
  const [isWalletSaved, setIsWalletSaved] = useState(false);

  // Prescription Upload Mock States
  const [prescriptionImage, setPrescriptionImage] = useState<string | null>(null);
  const [analyzingRx, setAnalyzingRx] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  // Voice Search Mock states
  const [voiceQuery, setVoiceQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [suggestedSpecialty, setSuggestedSpecialty] = useState('');

  // Localized centers list
  const healthcareCenters: PharmacyLab[] = [
    { id: '1', name: 'صيدلية العزبي - فرع مصر الجديدة', type: 'pharmacy', typeName: 'صيدلية', address: '٢٢ شارع الأهرام، الكوربة', phone: '19797', city: 'مصر الجديدة', area: 'الكوربة', is24h: true },
    { id: '2', name: 'صيدلية مصر - فرع المهندسين', type: 'pharmacy', typeName: 'صيدلية', address: '٥٥ شارع جامعة الدول العربية', phone: '19055', city: 'المهندسين', area: 'شارع جامعة الدول العربية', is24h: true },
    { id: '3', name: 'معامل البرج - فرع الدقي', type: 'lab', typeName: 'معمل تحاليل', address: '١٥ شارع التحرير، أمام سينما التحرير', phone: '19266', city: 'الدقي', area: 'شارع التحرير', is24h: false },
    { id: '4', name: 'معمل المختبر - فرع سموحة', type: 'lab', typeName: 'معمل تحاليل', address: '٨٨ شارع فوزي معاذ، سموحة', phone: '19014', city: 'سموحة', area: 'شارع فوزي معاذ', is24h: false },
    { id: '5', name: 'مركز كايرو سكان للأشعة - مدينة نصر', type: 'scan', typeName: 'مركز أشعة', address: '١١٢ شارع عباس العقاد', phone: '19090', city: 'مدينة نصر', area: 'شارع عباس العقاد', is24h: false },
    { id: '6', name: 'مستشفى السلام الدولي للطوارئ', type: 'hospital', typeName: 'مستشفى وطوارئ', address: 'كورنيش المعادي، القاهرة', phone: '19885', city: 'المعادي', area: 'كورنيش المعادي', is24h: true },
    { id: '7', name: 'المركز الفضي للعلاج الطبيعي والتأهيل', type: 'physio', typeName: 'علاج طبيعي', address: '٤٥ شارع 9، المعادي', phone: '0223594817', city: 'المعادي', area: 'شارع 9', is24h: false },
    { id: '8', name: 'مؤسسة الشفاء للتمريض المنزلي والمسنين', type: 'nurse', typeName: 'تمريض منزلي', address: 'خدمة منزلية متكاملة لجميع مناطق الجيزة والقاهرة', phone: '01099887766', city: 'الدقي', area: 'ميدان المساحة', is24h: true },
  ];

  const filteredCenters = healthcareCenters.filter(c => {
    const matchesType = dirType === 'all' || c.type === dirType;
    const matchesCity = dirCity === 'all' || c.city === dirCity;
    return matchesType && matchesCity;
  });

  // Handle Mock Prescription Analysis
  const handleUploadRx = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPrescriptionImage(URL.createObjectURL(file));
      setAnalyzingRx(true);
      setAnalysisResult(null);

      // Simulate a smart OCR analysis
      setTimeout(() => {
        setAnalyzingRx(false);
        setAnalysisResult({
          medicines: [
            { name: 'Concor 5mg', dose: 'قرص واحد يومياً', purpose: 'تنظيم ضربات القلب وضغط الدم', duration: 'مستمر' },
            { name: 'Panadol Joint', dose: 'قرص عند اللزوم', purpose: 'مسكن لآلام المفاصل والفقرات', duration: 'عند الحاجة' },
            { name: 'Neurobion Ampoules', dose: 'حقنة عضل كل ٣ أيام', purpose: 'مقوي للأعصاب وفيتامين ب المركب', duration: '٥ حقن' }
          ],
          instructions: 'يرجى مراجعة قياس ضغط الدم قبل تناول الجرعة اليومية، وتجنب التدخين والمشروبات الغازية.',
          confidence: '٩٨.٤%'
        });
      }, 3000);
    }
  };

  // Simulating the Voice Symptom recognition
  const handleVoiceTrigger = () => {
    setIsListening(true);
    setVoiceQuery('');
    setSuggestedSpecialty('');

    const symptomsAnswers = [
      { trigger: 'قلبي بيوجعني وصدرى ثقيل', query: 'ألم في الصدر ونبضات سريعة', spec: 'أمراض القلب والأوعية الدموية' },
      { trigger: 'طفلي عنده سخونية وبيكح', query: 'سخونة وسعال حاد عند الرضع', spec: 'طب الأطفال وحديثي الولادة' },
      { trigger: 'وجع في الركبة والظهر', query: 'آلام المفاصل والخشونة والفقرات', spec: 'جراحة العظام والمفاصل' },
      { trigger: 'حرقان في المعدة ومغص شديد', query: 'التهاب المعدة وارتجاع المريء', spec: 'الأمراض الجلدية والتجميل' }
    ];

    // Simulate listening
    setTimeout(() => {
      const randomSymptom = symptomsAnswers[Math.floor(Math.random() * symptomsAnswers.length)];
      setVoiceQuery(randomSymptom.trigger);
      setIsListening(false);
      setSuggestedSpecialty(randomSymptom.spec);
    }, 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto" dir="rtl" id="future-services-lab">
      
      {/* Overview Card Banner */}
      <div className="bg-gradient-to-r from-teal-600 to-emerald-600 rounded-3xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute -left-10 -bottom-10 opacity-15 text-white">
          <Sparkles className="w-56 h-56 rotate-12" />
        </div>
        <div className="space-y-2 relative z-10">
          <span className="bg-teal-500/30 text-teal-100 text-xxs font-bold px-3 py-1 rounded-full border border-teal-400/30 uppercase tracking-widest">
            المستقبل الصحي الذكي
          </span>
          <h2 className="text-2xl font-extrabold font-sans">مختبر الخدمات المستقبلية المتكاملة</h2>
          <p className="text-sm text-teal-50 max-w-2xl leading-relaxed">
            نحن لا نكتفي بكوننا دليلاً؛ نحن نصمم غد الرعاية الصحية في مصر. استعرض واختبر الأقسام والابتكارات الجديدة التي نعمل على تطويرها ودمجها في المنصة قريباً.
          </p>
        </div>
      </div>

      {/* Grid Switcher for Lab Modules */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          onClick={() => setActiveModule('prescription')}
          className={`p-4 rounded-2xl border transition-all text-center flex flex-col items-center justify-center gap-2 cursor-pointer ${
            activeModule === 'prescription'
              ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-600/10'
              : 'bg-white border-slate-100 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <FileText className="w-5 h-5" />
          <span className="text-xs font-bold">مفسر الروشتات بالذكاء الاصطناعي</span>
        </button>

        <button
          onClick={() => setActiveModule('directory')}
          className={`p-4 rounded-2xl border transition-all text-center flex flex-col items-center justify-center gap-2 cursor-pointer ${
            activeModule === 'directory'
              ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-600/10'
              : 'bg-white border-slate-100 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Pill className="w-5 h-5" />
          <span className="text-xs font-bold">دليل الصيدليات والمراكز الطبية</span>
        </button>

        <button
          onClick={() => setActiveModule('wallet')}
          className={`p-4 rounded-2xl border transition-all text-center flex flex-col items-center justify-center gap-2 cursor-pointer ${
            activeModule === 'wallet'
              ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-600/10'
              : 'bg-white border-slate-100 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-xs font-bold">البطاقة الطبية الموحدة لجمهورية مصر</span>
        </button>

        <button
          onClick={() => setActiveModule('voice')}
          className={`p-4 rounded-2xl border transition-all text-center flex flex-col items-center justify-center gap-2 cursor-pointer ${
            activeModule === 'voice'
              ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-600/10'
              : 'bg-white border-slate-100 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Mic className="w-5 h-5" />
          <span className="text-xs font-bold">مستشعر الأعراض والبحث الصوتي</span>
        </button>
      </div>

      {/* Module 1: AI Prescription Reader */}
      {activeModule === 'prescription' && (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-5 animate-fadeIn" id="module-prescription">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <FileText className="text-emerald-600 w-5 h-5" />
            <h3 className="text-base font-bold text-slate-950 font-sans">مفسر الروشتات والتقارير بالذكاء الاصطناعي (تحت التطوير)</h3>
          </div>

          <p className="text-xs text-slate-500">
            قم بتجربة رفع صورة روشتة طبية مكتوبة بخط يد الطبيب (أو أي تقرير طبي)، وسيقوم المحرك الذكي بتحويل الخط اليدوي الصعب إلى نصوص عربية مفهومة لتوضيح أسماء الأدوية ومواعيد الجرعات المقررة بدقة.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            
            {/* Left side: Upload area */}
            <div className="border-2 border-dashed border-slate-200 hover:border-emerald-400 bg-slate-50 rounded-2xl p-6 text-center space-y-3 flex flex-col items-center justify-center transition-colors">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Upload className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-700 block">اضغط لرفع الروشتة أو اسحب الصورة هنا</span>
                <span className="text-xxs text-slate-400 block">يدعم صيغ JPG, PNG, PDF بحد أقصى ٥ ميجابايت</span>
              </div>
              
              <label className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer transition-colors inline-block">
                تصفح الملفات
                <input type="file" onChange={handleUploadRx} className="hidden" accept="image/*" />
              </label>

              {prescriptionImage && (
                <div className="pt-4 border-t border-slate-200/60 w-full">
                  <span className="text-xxs text-slate-400 block mb-1">معاينة الملف المرفوع:</span>
                  <div className="relative aspect-video rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                    <img src={prescriptionImage} alt="Prescription" className="w-full h-full object-cover" />
                  </div>
                </div>
              )}
            </div>

            {/* Right side: AI parsing output */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 flex flex-col justify-between">
              <div>
                <span className="text-xxs font-bold text-emerald-700 bg-emerald-100/60 border border-emerald-100 px-2 py-0.5 rounded-md mb-3 inline-block">مخرجات التحليل والذكاء الاصطناعي</span>
                
                {analyzingRx && (
                  <div className="space-y-4 py-8 text-center">
                    <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-700">جاري قراءة خط يد الطبيب ومعايرة المصطلحات الطبية...</p>
                      <p className="text-xxs text-slate-400">نستخدم محرك Vision AI المتطور</p>
                    </div>
                  </div>
                )}

                {!analyzingRx && !analysisResult && (
                  <div className="py-12 text-center text-slate-400 text-xs">
                    يرجى رفع أو اختيار ملف روشتة لبدء قراءة الأدوية والجرعات بشكل افتراضي.
                  </div>
                )}

                {analysisResult && (
                  <div className="space-y-4 animate-fadeIn text-xs">
                    <div className="space-y-2.5">
                      <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-slate-100">
                        <span className="font-bold text-slate-800">الأدوية المكتشفة في الروشتة:</span>
                        <span className="bg-emerald-100 text-emerald-800 text-xxs font-bold px-1.5 py-0.5 rounded-md">دقة {analysisResult.confidence}</span>
                      </div>
                      
                      <div className="space-y-2">
                        {analysisResult.medicines.map((m: any, idx: number) => (
                          <div key={idx} className="bg-white p-2.5 rounded-xl border border-slate-100/60 space-y-1">
                            <div className="flex justify-between">
                              <span className="font-mono font-bold text-emerald-700">{m.name}</span>
                              <span className="text-slate-400 font-medium">{m.dose}</span>
                            </div>
                            <p className="text-xxs text-slate-500">الغرض: {m.purpose} • المدة: {m.duration}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-amber-50 border border-amber-100 p-3 rounded-xl text-xxs text-amber-800 space-y-1">
                      <span className="font-bold block">ملاحظة طبية إضافية:</span>
                      <p>{analysisResult.instructions}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 text-xxs text-slate-400 text-left">
                * هذه الميزة لأغراض توضيحية فقط؛ يجب الالتزام الكامل بإرشادات الطبيب أو الصيدلي الشفهية.
              </div>

            </div>

          </div>
        </div>
      )}

      {/* Module 2: Pharmacy Directory */}
      {activeModule === 'directory' && (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-6 animate-fadeIn" id="module-directory">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Pill className="text-emerald-600 w-5 h-5" />
              <h3 className="text-base font-bold text-slate-950 font-sans">دليل الصيدليات ومراكز التحاليل والأشعة</h3>
            </div>
            
            {/* Filtering controls */}
            <div className="flex gap-2">
              <select
                value={dirType}
                onChange={(e) => setDirType(e.target.value)}
                className="text-xxs px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white cursor-pointer"
              >
                <option value="all">كل الخدمات</option>
                <option value="pharmacy">صيدليات</option>
                <option value="lab">معامل تحاليل</option>
                <option value="scan">مراكز أشعة</option>
                <option value="hospital">مستشفيات</option>
                <option value="physio">علاج طبيعي</option>
                <option value="nurse">تمريض منزلي</option>
              </select>

              <select
                value={dirCity}
                onChange={(e) => setDirCity(e.target.value)}
                className="text-xxs px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white cursor-pointer"
              >
                <option value="all">كل المناطق</option>
                <option value="مصر الجديدة">مصر الجديدة</option>
                <option value="المهندسين">المهندسين</option>
                <option value="الدقي">الدقي</option>
                <option value="المعادي">المعادي</option>
                <option value="سموحة">سموحة</option>
                <option value="مدينة نصر">مدينة نصر</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredCenters.map((center) => (
              <div key={center.id} className="bg-slate-50 hover:bg-white border border-slate-100 hover:border-emerald-200 rounded-2xl p-4 transition-all flex flex-col justify-between gap-3 shadow-xxs group">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xxs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100/50">
                      {center.typeName}
                    </span>
                    {center.is24h && (
                      <span className="text-xxs font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded-md border border-rose-100 flex items-center gap-1 animate-pulse">
                        ٢٤ ساعة طوارئ
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors font-sans">{center.name}</h4>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Map className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{center.address}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100/60 pt-2.5 text-xs">
                  <span className="text-slate-400">الخط الساخن: <strong className="text-slate-700 font-mono font-bold">{center.phone}</strong></span>
                  <a
                    href={`https://wa.me/2${center.phone}?text=مرحباً، أود التواصل معكم من خلال دليل الأطباء الذكي`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xxs font-bold text-emerald-700 bg-emerald-100/40 px-2.5 py-1 rounded-lg border border-emerald-100/50 hover:bg-emerald-100"
                  >
                    طلب دواء / حجز
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Module 3: Digital Health Wallet */}
      {activeModule === 'wallet' && (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-6 animate-fadeIn" id="module-wallet">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <User className="text-emerald-600 w-5 h-5" />
            <h3 className="text-base font-bold text-slate-950 font-sans">البطاقة الصحية الرقمية المصرية (تحت التطوير)</h3>
          </div>

          <p className="text-xs text-slate-500">
            أنشئ بطاقتك الصحية الموحدة مجاناً لتسجيل فصيلة دمك، والأمراض المزمنة، والحساسية ضد الأدوية لعرضها فوراً في مكاتب الاستقبال بمختلف العيادات والمستشفيات بمجرد مسح كود QR.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            
            {/* Left side: input fields */}
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">اسم حامل البطاقة بالكامل</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="مثال: أحمد عبد الله الرفاعي"
                  className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 block">فصيلة الدم</label>
                  <select
                    value={bloodType}
                    onChange={(e) => setBloodType(e.target.value)}
                    className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white cursor-pointer"
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 block">تاريخ التسجيل</label>
                  <input
                    type="text"
                    readOnly
                    value="٢٠٢٦ / ٠٧ / ٠١"
                    className="w-full text-center text-xs px-3 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">حساسية ضد الأدوية أو الأغذية</label>
                <input
                  type="text"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  placeholder="مثال: البنسلين، ألبان، فول صويا"
                  className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">الأمراض والعمليات المزمنة</label>
                <input
                  type="text"
                  value={chronicDiseases}
                  onChange={(e) => setChronicDiseases(e.target.value)}
                  placeholder="مثال: السكري، ضغط مرتفع، جراحة قلب قديمة"
                  className="w-full text-right text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  if (patientName.trim()) setIsWalletSaved(true);
                }}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                توليد بطاقة الطوارئ الرقمية
              </button>
            </div>

            {/* Right side: Digital Card Rendering */}
            <div className="flex items-center justify-center bg-slate-50 p-4 rounded-2xl border border-slate-200/60 relative overflow-hidden">
              
              {!isWalletSaved ? (
                <div className="text-center text-slate-400 text-xs py-12">
                  املأ الحقول السابقة واضغط على توليد لعرض بطاقة الهوية الطبية الموثقة والباركود.
                </div>
              ) : (
                <div className="w-full bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white rounded-2xl p-5 space-y-6 shadow-md border border-emerald-500/20 relative animate-scaleUp">
                  
                  {/* Card Header */}
                  <div className="flex justify-between items-start">
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-emerald-400 font-bold tracking-widest block uppercase">EGYPT DIGITAL HEALTH AUTHORITIY</span>
                      <h4 className="text-sm font-extrabold font-sans">بطاقة الصحة الموحدة</h4>
                    </div>
                    <div className="p-1.5 bg-emerald-500/20 rounded-lg text-emerald-400 text-xs font-mono font-extrabold">
                      {bloodType}
                    </div>
                  </div>

                  {/* Card Main Info */}
                  <div className="space-y-3.5 text-xs">
                    <div>
                      <span className="text-[9px] text-slate-400 block mb-0.5">اسم المريض</span>
                      <strong className="text-sm font-bold block">{patientName}</strong>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xxs">
                      <div>
                        <span className="text-[9px] text-slate-400 block mb-0.5">حساسية ضد الأدوية</span>
                        <p className="font-semibold text-rose-300 truncate">{allergies || 'لا يوجد حساسية معروفة'}</p>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block mb-0.5">أمراض مزمنة</span>
                        <p className="font-semibold text-amber-300 truncate">{chronicDiseases || 'سليم تماماً'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer with Mock QR code */}
                  <div className="flex justify-between items-center border-t border-slate-700/60 pt-4 text-xxs">
                    <div className="space-y-0.5 text-slate-400">
                      <span>الرقم الصحي للبطاقة:</span>
                      <span className="font-mono text-white block">EG-762-893-X</span>
                    </div>

                    {/* QR Code mock */}
                    <div className="w-10 h-10 bg-white p-1 rounded-md shrink-0">
                      <img src="https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&q=80&w=150" alt="QR Code" className="w-full h-full object-cover filter grayscale contrast-200" />
                    </div>
                  </div>

                  <span className="absolute top-2 left-2 text-[8px] bg-emerald-500 text-slate-950 font-bold px-1.5 py-0.5 rounded">مؤمنة ونشطة</span>

                </div>
              )}

            </div>

          </div>
        </div>
      )}

      {/* Module 4: Voice Search */}
      {activeModule === 'voice' && (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-6 animate-fadeIn" id="module-voice">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Mic className="text-emerald-600 w-5 h-5" />
            <h3 className="text-base font-bold text-slate-950 font-sans">مستشعر الأعراض والتحليل الصوتي التلقائي (تحت التطوير)</h3>
          </div>

          <p className="text-xs text-slate-500">
            اضغط على الميكروفون وتحدث إلينا بلغتك أو لهجتك العامية لتشخيص ووصف مشكلتك الصحية، وسيقوم المحرك الذكي بتحليل نبرة صوتك وأعراضك الطبية وإرشادك لأقرب التخصصات الموصى بزيارتها فوراً.
          </p>

          <div className="max-w-md mx-auto py-8 text-center space-y-6">
            
            {/* Listening button */}
            <div className="relative inline-block">
              <button
                onClick={handleVoiceTrigger}
                disabled={isListening}
                className={`w-20 h-20 rounded-full flex items-center justify-center transition-all cursor-pointer relative z-10 ${
                  isListening
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                }`}
              >
                <Mic className="w-8 h-8" />
              </button>
              {isListening && (
                <div className="absolute inset-0 bg-rose-500 rounded-full animate-ping opacity-35"></div>
              )}
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-500 block">
                {isListening ? 'جاري الاستماع لشكواك الآن ومطابقة الأصوات...' : 'اضغط على الميكروفون للتحدث'}
              </span>
              <p className="text-xxs text-slate-400 max-w-xs mx-auto">
                أمثلة للتحدث: &ldquo;طفلي الصغير يعاني من رشح وحرارة مرتفعة منذ الصباح&rdquo; أو &ldquo;أشعر بألم ووخز خفيف في الصدر والذراع الأيسر&rdquo;
              </p>
            </div>

            {voiceQuery && (
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3 text-right animate-scaleUp">
                <div>
                  <span className="text-xxs text-slate-400 block mb-0.5">النص الصوتي الملتقط:</span>
                  <p className="text-xs font-bold text-slate-800 italic">&ldquo;{voiceQuery}&rdquo;</p>
                </div>

                {suggestedSpecialty && (
                  <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-slate-500">التخصص الطبي الموصى به:</span>
                    <strong className="text-emerald-700 font-bold">{suggestedSpecialty}</strong>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
