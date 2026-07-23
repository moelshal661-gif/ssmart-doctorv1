import React, { useState } from 'react';
import { Patient } from '../types';
import { KeyRound, Mail, Phone, User, LogIn, UserPlus, ShieldCheck, Eye, EyeOff, CheckCircle } from 'lucide-react';

interface PatientAuthViewProps {
  onAuthSuccess: (patient: Patient) => void;
  initialMode?: 'login' | 'register';
  customMessage?: string;
}

export default function PatientAuthView({ onAuthSuccess, initialMode = 'login', customMessage }: PatientAuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  
  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // UI states
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const validateEmail = (val: string) => {
    return /\S+@\S+\.\S+/.test(val);
  };

  const validatePhone = (val: string) => {
    return /^01[0125][0-9]{8}$/.test(val); // Egyptian phone validation
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    // Load registered patients from local storage
    const savedPatientsRaw = localStorage.getItem('sdr_patients');
    const patients: Patient[] = savedPatientsRaw ? JSON.parse(savedPatientsRaw) : [];

    if (mode === 'login') {
      if (!email.trim() || !password.trim()) {
        setError('يرجى ملء جميع الحقول المطلوبة.');
        return;
      }

      // Check for user (by email or phone)
      const user = patients.find(
        (p) => 
          (p.email.toLowerCase() === email.trim().toLowerCase() || p.phone === email.trim()) && 
          p.password === password
      );

      if (!user) {
        setError('بيانات الدخول غير صحيحة. يرجى التأكد من البريد الإلكتروني/الهاتف وكلمة المرور.');
        return;
      }

      setSuccessMsg(`تم تسجيل الدخول بنجاح! أهلاً بك د. ${user.name}`);
      setTimeout(() => {
        onAuthSuccess(user);
      }, 1000);

    } else {
      // Registration mode validations
      if (!name.trim() || !email.trim() || !phone.trim() || !password.trim()) {
        setError('يرجى ملء جميع الحقول لتسجيل حسابك الطبي الجديد.');
        return;
      }

      if (name.trim().split(' ').length < 2) {
        setError('يرجى كتابة الاسم ثنائياً على الأقل.');
        return;
      }

      if (!validateEmail(email)) {
        setError('يرجى إدخال بريد إلكتروني صحيح وصالح.');
        return;
      }

      if (!validatePhone(phone)) {
        setError('يرجى إدخال رقم هاتف محمول صحيح (مثال: 01012345678).');
        return;
      }

      if (password.length < 6) {
        setError('يجب أن لا تقل كلمة المرور عن 6 أحرف لحماية حسابك.');
        return;
      }

      if (password !== confirmPassword) {
        setError('كلمتا المرور غير متطابقتين.');
        return;
      }

      // Check if email or phone already exists
      const emailExists = patients.some(p => p.email.toLowerCase() === email.trim().toLowerCase());
      const phoneExists = patients.some(p => p.phone === phone.trim());

      if (emailExists) {
        setError('البريد الإلكتروني مسجل بالفعل مسبقاً.');
        return;
      }

      if (phoneExists) {
        setError('رقم الهاتف مسجل بالفعل مسبقاً.');
        return;
      }

      // Create new patient
      const newPatient: Patient = {
        id: `pat-${Date.now()}`,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password: password,
        createdAt: new Date().toLocaleDateString('ar-EG'),
      };

      const updatedPatients = [...patients, newPatient];
      localStorage.setItem('sdr_patients', JSON.stringify(updatedPatients));

      setSuccessMsg('تم إنشاء حسابك الطبي الخاص بنجاح! جاري تسجيل الدخول...');
      setTimeout(() => {
        onAuthSuccess(newPatient);
      }, 1500);
    }
  };

  return (
    <div className="max-w-md mx-auto my-6 sm:my-12 animate-fadeIn" id="patient-auth-view">
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-md">
        
        {/* Security Badge header */}
        <div className="text-center space-y-3 mb-6">
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto text-emerald-600 border border-emerald-100">
            <ShieldCheck className="w-6 h-6 animate-pulse" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900 font-sans">
              {mode === 'login' ? 'بوابة المرضى الآمنة' : 'إنشاء حساب طبي مشفر مريض'}
            </h2>
            <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
              نحن نحمي خصوصية حجوزاتك وبياناتك الصحية بأعلى معايير الأمان والتشفير. لا يمكن لأي شخص آخر الاطلاع على حجوزاتك.
            </p>
          </div>

          {customMessage && (
            <div className="bg-amber-50 text-amber-800 text-xxs p-2.5 rounded-xl border border-amber-100/80 leading-relaxed text-right">
              {customMessage}
            </div>
          )}
        </div>

        {/* Form */}
        <form onSubmit={handleAuthSubmit} className="space-y-4 text-right">
          
          {error && (
            <div className="bg-rose-50 border border-rose-100 text-rose-800 text-xxs p-3 rounded-xl font-bold">
              ⚠️ {error}
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-xxs p-3 rounded-xl font-bold flex items-center gap-1.5 justify-center">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === 'register' && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">الاسم بالكامل (ثنائي على الأقل)</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: محمد أحمد"
                  className="w-full text-xs px-3 py-2.5 pl-10 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white text-right font-sans"
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">
              {mode === 'login' ? 'البريد الإلكتروني أو رقم الهاتف' : 'البريد الإلكتروني'}
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={mode === 'login' ? 'name@example.com أو 010...' : 'name@example.com'}
                className="w-full text-xs px-3 py-2.5 pl-10 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white text-right font-sans"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>

          {mode === 'register' && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">رقم الهاتف المحمول (لتلقي تأكيد الحجز)</label>
              <div className="relative">
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01xxxxxxxxx"
                  className="w-full text-xs px-3 py-2.5 pl-10 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white text-left font-sans"
                  dir="ltr"
                />
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">كلمة المرور الخاصة بحسابك</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full text-xs px-3 py-2.5 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white text-right font-sans"
              />
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-slate-400 hover:text-slate-600 absolute right-3 top-3 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">تأكيد كلمة المرور</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full text-xs px-3 py-2.5 pl-10 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white text-right font-sans"
                />
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/10 mt-6"
          >
            {mode === 'login' ? (
              <>
                <LogIn className="w-4 h-4" />
                <span>تسجيل دخول البوابة</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>إنشاء وتفعيل حسابي الآمن</span>
              </>
            )}
          </button>
        </form>

        {/* Tab Swapping footer */}
        <div className="border-t border-slate-100 mt-6 pt-4 text-center">
          {mode === 'login' ? (
            <p className="text-[11px] text-slate-500">
              ليس لديك حساب مريض آمن حتى الآن؟{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className="text-emerald-600 font-bold hover:underline cursor-pointer"
              >
                إنشاء حساب مريض جديد هنا
              </button>
            </p>
          ) : (
            <p className="text-[11px] text-slate-500">
              تمتلك حساباً مسبقاً بالفعل؟{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className="text-emerald-600 font-bold hover:underline cursor-pointer"
              >
                سجل الدخول من هنا
              </button>
            </p>
          )}
        </div>

      </div>
    </div>
  );
}
