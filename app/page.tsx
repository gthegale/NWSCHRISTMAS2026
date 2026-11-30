'use client';

import { useState } from 'react';

type DivisionType = 'lower' | 'upper' | 'all';

interface CompetitionEvent {
  id: string;
  name: string;
  divisions: ('lower' | 'upper' | 'all')[];
  requiresVideoLink?: boolean;
  notePlaceholder: string;
}

const EVENTS: CompetitionEvent[] = [
  {
    id: 'spelling-bee',
    name: 'Spelling Bee การแข่งขันสะกดคำภาษาอังกฤษ',
    divisions: ['lower', 'upper'],
    notePlaceholder:
      'ระบุข้อมูลเพิ่มเติม เช่น รายชื่อคู่/ผู้ฝึกซ้อม หรือหมายเหตุ (ถ้ามี)',
  },
  {
    id: 'storytelling',
    name: 'Storytelling การแข่งขันเล่านิทานภาษาอังกฤษ',
    divisions: ['lower', 'upper'],
    notePlaceholder: 'ระบุชื่อเรื่องนิทานหรือแนวคิดการเล่า (ถ้ามี)',
  },
  {
    id: 'pictorial-writing',
    name: 'Pictorial Writing การแข่งขันเขียนเรื่องสั้นภาษาอังกฤษประกอบภาพ',
    divisions: ['lower', 'upper'],
    notePlaceholder: 'ระบุหัวข้อหรือหมายเหตุเพิ่มเติม (ถ้ามี)',
  },
  {
    id: 'english-handwriting',
    name: 'English Handwriting Competition การแข่งขันคัดลายมือภาษาอังกฤษ',
    divisions: ['lower', 'upper'],
    notePlaceholder: 'ระบุหมายเหตุเพิ่มเติม (ถ้ามี)',
  },
  {
    id: 'chinese-handwriting',
    name: 'Chinese Handwriting Competition การแข่งขันคัดลายมือภาษาจีน',
    divisions: ['lower', 'upper'],
    notePlaceholder: 'ระบุหมายเหตุเพิ่มเติม (ถ้ามี)',
  },
  {
    id: 'japanese-handwriting',
    name: 'Japanese Handwriting Competition การแข่งขันคัดลายมือภาษาญี่ปุ่น',
    divisions: ['lower', 'upper'],
    notePlaceholder: 'ระบุหมายเหตุเพิ่มเติม (ถ้ามี)',
  },
  {
    id: 'singing-eng',
    name: 'Singing Contest (ENG) การประกวดร้องเพลงภาษาอังกฤษ',
    divisions: ['lower', 'upper'],
    requiresVideoLink: true,
    notePlaceholder: 'ระบุชื่อเพลง ศิลปิน และ CODE NAME ลับของตนเอง',
  },
  {
    id: 'singing-chi',
    name: 'Singing Contest (CHI) การประกวดร้องเพลงภาษาจีน',
    divisions: ['lower', 'upper'],
    requiresVideoLink: true,
    notePlaceholder: 'ระบุชื่อเพลง ศิลปิน และ CODE NAME ลับของตนเอง',
  },
  {
    id: 'singing-jap',
    name: 'Singing Contest (JAP) การประกวดร้องเพลงภาษาญี่ปุ่น',
    divisions: ['lower', 'upper'],
    requiresVideoLink: true,
    notePlaceholder: 'ระบุชื่อเพลง ศิลปิน และ CODE NAME ลับของตนเอง',
  },
  {
    id: 'cover-dance',
    name: 'Cover Dance การประกวดเต้นคัฟเวอร์ (รุ่นรวมไม่แยกระดับ)',
    divisions: ['all'],
    requiresVideoLink: true,
    notePlaceholder: 'ระบุชื่อทีม เพลงที่คัฟเวอร์ หรือรายชื่อสมาชิก (ถ้ามี)',
  },
  {
    id: 'drawing-masquerade',
    name: 'การประกวดวาดภาพและระบายสี หัวข้อ The Masquerade of Christmas 2026',
    divisions: ['lower', 'upper'],
    notePlaceholder: 'ระบุแนวคิดภาพหรือเทคนิคสีที่ใช้ (ถ้ามี)',
  },
];

const THAI_TITLES = ['ด.ช.', 'ด.ญ.', 'นาย', 'นางสาว'];
const EN_TITLES = ['Master', 'Miss', 'Mr.', 'Ms.'];
const LOWER_GRADES = ['ม.1', 'ม.2', 'ม.3'];
const UPPER_GRADES = ['ม.4', 'ม.5', 'ม.6'];
const ALL_GRADES = [...LOWER_GRADES, ...UPPER_GRADES];

const DEFAULT_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbyOi8ZE_PPfjIjVWvXdoaPk8lrZZxVrcG0Ek3KbDXfeyQm8ffJGSW0nzg6PRmKVxTML/exec';

export default function MasqueradeRegistrationPage() {
  const [showIntro, setShowIntro] = useState(true);
  const [selectedEventId, setSelectedEventId] = useState(EVENTS[0].id);
  const [division, setDivision] = useState<DivisionType>('lower');

  const [formData, setFormData] = useState({
    titleTh: '',
    fullNameTh: '',
    titleEn: '',
    fullNameEn: '',
    phone: '',
    gradeLevel: 'ม.1',
    classroom: '',
    videoLink: '',
    note: '',
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedAt, setSubmittedAt] = useState('');
  const [imgError, setImgError] = useState(false);
  const [error, setError] = useState('');

  const currentEvent =
    EVENTS.find((ev) => ev.id === selectedEventId) || EVENTS[0];

  const isOpenDivision = currentEvent.divisions.includes('all');
  const activeDivision: DivisionType = isOpenDivision
    ? 'all'
    : division === 'all'
    ? 'lower'
    : division;

  const availableGrades =
    activeDivision === 'all'
      ? ALL_GRADES
      : activeDivision === 'lower'
      ? LOWER_GRADES
      : UPPER_GRADES;

  const handleEventChange = (nextEventId: string) => {
    setSelectedEventId(nextEventId);
    const nextEvent = EVENTS.find((ev) => ev.id === nextEventId) || EVENTS[0];

    if (nextEvent.divisions.includes('all')) {
      setDivision('all');
      if (!ALL_GRADES.includes(formData.gradeLevel)) {
        setFormData((prev) => ({ ...prev, gradeLevel: 'ม.1' }));
      }
    } else {
      const safeDiv: 'lower' | 'upper' =
        division === 'upper' ? 'upper' : 'lower';
      setDivision(safeDiv);
      const validGrades = safeDiv === 'lower' ? LOWER_GRADES : UPPER_GRADES;
      if (!validGrades.includes(formData.gradeLevel)) {
        setFormData((prev) => ({ ...prev, gradeLevel: validGrades[0] }));
      }
    }
  };

  const handleDivisionChange = (nextDivision: 'lower' | 'upper') => {
    setDivision(nextDivision);
    const nextGrades = nextDivision === 'lower' ? LOWER_GRADES : UPPER_GRADES;
    setFormData((prev) => ({
      ...prev,
      gradeLevel: nextGrades.includes(prev.gradeLevel)
        ? prev.gradeLevel
        : nextGrades[0],
    }));
  };

  const getDivisionLabel = (div: DivisionType) => {
    if (div === 'all') return 'ทุกระดับชั้น (รุ่นรวมไม่แยกระดับ)';
    if (div === 'upper') return 'ระดับมัธยมปลาย (Upper Secondary)';
    return 'ระดับมัธยมต้น (Lower Secondary)';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const scriptUrl =
        process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL || DEFAULT_SCRIPT_URL;

      const payload = {
        event: currentEvent.name,
        division: getDivisionLabel(activeDivision),
        titleTh: formData.titleTh,
        fullNameTh: formData.fullNameTh,
        titleEn: formData.titleEn,
        fullNameEn: formData.fullNameEn,
        phone: formData.phone,
        gradeLevel: formData.gradeLevel,
        classroom: formData.classroom,
        videoLink: currentEvent.requiresVideoLink ? formData.videoLink : '-',
        note: formData.note || '-',
      };

      await fetch(scriptUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const now = new Date();
      setSubmittedAt(
        now.toLocaleString('th-TH', {
          dateStyle: 'medium',
          timeStyle: 'short',
        })
      );
      setSubmitted(true);
    } catch {
      setError('เกิดข้อผิดพลาดในการส่งข้อมูล กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setFormData({
      titleTh: '',
      fullNameTh: '',
      titleEn: '',
      fullNameEn: '',
      phone: '',
      gradeLevel: availableGrades[0],
      classroom: '',
      videoLink: '',
      note: '',
    });
  };

  // ==========================================
  // หน้าแรกแนวตั้ง โปสเตอร์ทองอร่าม + แสงไฟงานเต้นรำ
  // ==========================================
  if (showIntro) {
    return (
      <div className="min-h-screen bg-[#1e150e] text-amber-50 flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
        <img
          src="https://lh3.googleusercontent.com/d/1iWuLO_7wyfsxPNJR7DtlVZpY5_spN8jP"
          alt="Masquerade Background"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center brightness-110"
        />

        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 18%, rgba(254,240,138,0.28) 0%, rgba(250,204,21,0.14) 48%, rgba(30,18,10,0.14) 100%)',
          }}
        />

        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[420px] sm:w-[560px] h-[125vh] blur-2xl opacity-80 animate-pulse"
          style={{
            background:
              'linear-gradient(180deg, rgba(254,249,195,0.75) 0%, rgba(250,204,21,0.35) 45%, rgba(245,158,11,0) 88%)',
            clipPath: 'polygon(34% 0%, 66% 0%, 98% 100%, 2% 100%)',
          }}
        />

        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="absolute top-[11%] left-[14%] w-3 h-3 rounded-full bg-yellow-100 shadow-[0_0_22px_6px_rgba(253,224,71,0.95)] animate-ping" />
          <span className="absolute top-[20%] right-[15%] w-2.5 h-2.5 rounded-full bg-amber-100 shadow-[0_0_20px_5px_rgba(251,191,36,0.95)] animate-pulse" />
          <span className="absolute top-[42%] left-[9%] w-3.5 h-3.5 rounded-full bg-yellow-200 shadow-[0_0_24px_7px_rgba(250,204,21,0.9)] animate-pulse" />
          <span className="absolute bottom-[22%] right-[14%] w-3 h-3 rounded-full bg-yellow-100 shadow-[0_0_22px_6px_rgba(253,224,71,0.95)] animate-ping" />
          <span className="absolute bottom-[13%] left-[18%] w-2.5 h-2.5 rounded-full bg-amber-200 shadow-[0_0_20px_5px_rgba(251,191,36,0.9)] animate-pulse" />
        </div>

        <div className="relative z-10 w-full max-w-[430px] sm:max-w-[470px] rounded-[2rem] overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.55),0_0_70px_rgba(253,224,71,0.45)] bg-[#221419] flex flex-col">
          <div className="pointer-events-none absolute inset-2.5 rounded-[1.55rem] border border-yellow-200/45 z-20" />

          <div className="relative w-full aspect-[4/5] bg-[#26151b] overflow-hidden">
            <img
              src="https://lh3.googleusercontent.com/d/1AvuenRVPUa7vhrl4F2YgyDWhWab7RTWw"
              alt="The Masquerade of Christmas 2026"
              className="w-full h-full object-cover object-center"
            />
            <div className="pointer-events-none absolute -top-14 -right-14 w-64 h-64 rounded-full bg-yellow-200/35 blur-2xl animate-pulse" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#261419] via-[#261419]/40 to-transparent" />
          </div>

          <div className="relative z-20 px-6 sm:px-7 pt-2.5 pb-6 sm:pb-7 bg-gradient-to-b from-[#261419] via-[#31171e] to-[#3d1b24] border-t border-amber-300/45 text-center">
            <div className="flex items-center justify-center gap-2.5 text-[11px] tracking-[0.28em] uppercase text-yellow-200 font-semibold mb-3.5">
              <span className="h-[1px] w-7 bg-yellow-300/70" />
              <span>Masquerade 2026</span>
              <span className="h-[1px] w-7 bg-yellow-300/70" />
            </div>

            <button
              type="button"
              onClick={() => setShowIntro(false)}
              className="group w-full py-3.5 sm:py-4 px-5 rounded-xl bg-gradient-to-r from-[#e5b84b] via-[#fff0a8] to-[#e5b84b] text-[#1f0b10] font-extrabold text-xs sm:text-sm md:text-base tracking-wide shadow-[0_0_32px_rgba(253,224,71,0.55)] hover:brightness-105 active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>เข้าร่วมรายการแข่งขัน Masquerade of Christmas 2026</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // หน้าบัตรยืนยันการสมัคร (เด้งขึ้นทันทีหลังกดส่ง)
  // ==========================================
  if (submitted) {
    return (
      <div className="min-h-screen bg-[#1e150e] text-amber-50 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <img
          src="https://lh3.googleusercontent.com/d/1iWuLO_7wyfsxPNJR7DtlVZpY5_spN8jP"
          alt="Masquerade Background"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center brightness-110"
        />

        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 20%, rgba(254,240,138,0.24) 0%, rgba(250,204,21,0.12) 52%, rgba(24,14,8,0.32) 100%)',
          }}
        />

        <div className="relative z-10 w-full max-w-sm aspect-[4/5] rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.65)] border-2 border-black/90 bg-gradient-to-b from-[#230910] via-[#120c14] to-[#0a0f18]">
          {!imgError && (
            <img
              src="https://lh3.googleusercontent.com/d/1PKWWTXwa0W4asPU-EhzyoM8bq8U0DHwr"
              alt="The Masquerade of Christmas 2026 Invitation Envelope"
              onError={() => setImgError(true)}
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/35" />

          <div className="relative z-10 h-full flex flex-col justify-between p-4 sm:p-5">
            <div className="relative pt-1 px-2 text-center">
              <img
                src="https://lh3.googleusercontent.com/d/1h8tHLLnnmbmHHwP6PrTrnHi25mdn0ifc"
                alt="Masquerade Mask Logo"
                className="absolute top-0 left-0 h-20 sm:h-24 w-auto object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]"
              />

              <div className="pt-16 sm:pt-20">
                <p className="text-[10px] tracking-[0.28em] uppercase font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#5c0b16] via-[#991b1b] to-[#450a0a]">
                  OFFICIAL ENTRY PASS
                </p>
                <h2 className="text-lg sm:text-xl font-extrabold leading-tight mt-0.5 text-transparent bg-clip-text bg-gradient-to-r from-[#450a0a] via-[#991b1b] to-[#6b0f1a]">
                  Masquerade of Christmas 2026
                </h2>
              </div>
            </div>

            <div className="text-left">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/60 text-amber-300 text-[10px] font-bold tracking-widest uppercase shrink-0">
                  CONFIRMED PASS ✓
                </span>
                <span className="text-[10px] text-amber-200/80 truncate">
                  {submittedAt}
                </span>
              </div>

              <div className="bg-black/80 backdrop-blur-md border border-amber-400/45 rounded-2xl p-3.5 space-y-1 text-[11px] leading-snug shadow-inner overflow-hidden">
                <p className="text-amber-300 font-bold text-xs break-words">
                  {currentEvent.name}
                </p>
                <p className="text-amber-100/90 break-words">
                  <span className="text-amber-400 font-semibold">ระดับ:</span>{' '}
                  {getDivisionLabel(activeDivision)}
                </p>

                <div className="pt-0.5">
                  <p className="text-white font-bold text-xs break-words">
                    {formData.titleTh} {formData.fullNameTh}
                  </p>
                  {(formData.titleEn || formData.fullNameEn) && (
                    <p className="text-slate-300 text-[11px] break-words">
                      {formData.titleEn} {formData.fullNameEn}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-slate-200 pt-1.5 border-t border-white/15">
                  <span className="break-all">
                    <strong className="text-amber-400">ชั้น/ห้อง:</strong>{' '}
                    {formData.gradeLevel}/{formData.classroom}
                  </span>
                  <span className="break-all">
                    <strong className="text-amber-400">โทร:</strong>{' '}
                    {formData.phone}
                  </span>
                </div>

                {currentEvent.requiresVideoLink && formData.videoLink && (
                  <p className="text-emerald-300 text-[10px] pt-0.5">
                    แนบลิงก์ผลงานเรียบร้อยแล้ว ✓
                  </p>
                )}
              </div>

              <p className="text-[10px] text-center text-amber-200/95 mt-2 font-medium">
                📸 กรุณาแคปหน้าจอการ์ดใบนี้เก็บไว้เป็นหลักฐาน
              </p>
            </div>
          </div>
        </div>

        <div
          className="relative z-10 mt-4 w-full max-w-sm py-3 px-4 rounded-2xl shadow-[0_0_28px_rgba(245,198,90,0.35)] text-center select-none overflow-hidden"
          style={{
            background:
              'linear-gradient(115deg, #c9972c 0%, #f3cf6b 48%, #fff1b8 76%, #d4a135 100%)',
          }}
        >
          <p
            className="font-sans font-bold text-sm sm:text-base leading-tight text-transparent bg-clip-text whitespace-nowrap"
            style={{
              backgroundImage:
                'linear-gradient(115deg, #050505 0%, #262223 52%, #090808 100%)',
            }}
          >
            HIDE THE FACE, DO NOT BE LATE
          </p>
        </div>

        <button
          type="button"
          onClick={resetForm}
          className="relative z-10 mt-3 text-xs text-amber-200/85 hover:text-amber-100 underline underline-offset-4 cursor-pointer"
        >
          สมัครรายการเพิ่มเติม
        </button>
      </div>
    );
  }

  // ==========================================
  // หน้าฟอร์มรับสมัคร
  // ==========================================
  return (
    <div className="min-h-screen bg-[#090c10] text-slate-100 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-36 left-1/2 -translate-x-1/2 w-[680px] h-[280px] bg-red-900/25 blur-[130px] rounded-full" />
      <div className="pointer-events-none absolute bottom-0 right-0 w-[420px] h-[280px] bg-emerald-900/20 blur-[130px] rounded-full" />

      <div className="max-w-3xl mx-auto px-4 py-8 md:py-10 relative z-10">
        <header className="text-center mb-7">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-amber-400/35 bg-amber-500/10 text-amber-300 text-xs tracking-[0.18em] uppercase mb-3">
            <span>✨</span> The Masquerade of Christmas 2026 <span>✨</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200">
            ระบบรับสมัครการแข่งขันงานคริสต์มาส
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-1.5">
            ร่วมแข่งขันกิจกรรมวันคริสต์มาสในธีม Masquerade ทั้ง 11 รายการ
            พร้อมและร่วมงานในวันที่ 25 ธันวาคม 2569 ณ หอประชุมสัตบรรณ
            โรงเรียนนาวังศึกษาวิช ชิงเกียรติบัตร และของรางวัลสุดพิเศษ
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="bg-[#11141a]/95 border border-amber-400/25 rounded-2xl p-5 md:p-7 shadow-2xl space-y-6"
        >
          {error && (
            <div className="bg-red-950/80 border border-red-500 text-red-200 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}

          {/* 1. เลือกรายการแข่งขัน */}
          <div>
            <label className="block text-sm font-bold text-white mb-2">
              1. เลือกรายการแข่งขัน <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedEventId}
              onChange={(e) => handleEventChange(e.target.value)}
              className="w-full bg-[#171b22] border border-slate-700/90 focus:border-amber-400 rounded-xl px-4 py-3 text-sm text-slate-100 outline-none transition"
            >
              {EVENTS.map((ev) => (
                <option
                  key={ev.id}
                  value={ev.id}
                  className="bg-[#171b22] text-white"
                >
                  {ev.name}
                </option>
              ))}
            </select>
          </div>

          {/* 2. ระดับการแข่งขัน */}
          <div>
            <label className="block text-sm font-bold text-white mb-2">
              2. ระดับการแข่งขัน <span className="text-red-500">*</span>
            </label>

            {isOpenDivision ? (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-400/50 text-amber-200">
                <div className="font-bold text-sm">
                  ทุกระดับชั้น (รุ่นรวมไม่แยกระดับ)
                </div>
                <div className="text-xs text-amber-100/75 mt-0.5">
                  เปิดรับสมัครนักเรียนทุกระดับชั้น ม.1 – ม.6
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleDivisionChange('lower')}
                  className={`text-left p-4 rounded-xl border transition cursor-pointer ${
                    activeDivision === 'lower'
                      ? 'bg-red-950/45 border-red-500 shadow-[0_0_0_1px_rgba(239,68,68,0.4)]'
                      : 'bg-[#171b22] border-slate-800 hover:border-amber-400/40'
                  }`}
                >
                  <div className="font-bold text-sm text-white">
                    ระดับมัธยมต้น (Lower Secondary)
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    สำหรับนักเรียนชั้น ม.1 – ม.3
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleDivisionChange('upper')}
                  className={`text-left p-4 rounded-xl border transition cursor-pointer ${
                    activeDivision === 'upper'
                      ? 'bg-red-950/45 border-red-500 shadow-[0_0_0_1px_rgba(239,68,68,0.4)]'
                      : 'bg-[#171b22] border-slate-800 hover:border-amber-400/40'
                  }`}
                >
                  <div className="font-bold text-sm text-white">
                    ระดับมัธยมปลาย (Upper Secondary)
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    สำหรับนักเรียนชั้น ม.4 – ม.6
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* คำนำหน้า (ไทย) + ชื่อ - นามสกุล (ภาษาไทย) */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                คำนำหน้า (ไทย) <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={formData.titleTh}
                onChange={(e) =>
                  setFormData({ ...formData, titleTh: e.target.value })
                }
                className="w-full bg-[#171b22] border border-slate-700/90 focus:border-amber-400 rounded-xl px-3.5 py-3 text-sm text-slate-100 outline-none transition"
              >
                <option value="">เลือกคำนำหน้า</option>
                {THAI_TITLES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-8">
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                ชื่อ - นามสกุล (ภาษาไทย) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="ไม่ต้องใส่คำนำหน้า เช่น พิชญะ นาวัง"
                value={formData.fullNameTh}
                onChange={(e) =>
                  setFormData({ ...formData, fullNameTh: e.target.value })
                }
                className="w-full bg-[#171b22] border border-slate-700/90 focus:border-amber-400 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition"
              />
            </div>
          </div>

          {/* คำนำหน้า (อังกฤษ) + ชื่อ - นามสกุล (ภาษาอังกฤษ) */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                คำนำหน้า (อังกฤษ)
              </label>
              <select
                value={formData.titleEn}
                onChange={(e) =>
                  setFormData({ ...formData, titleEn: e.target.value })
                }
                className="w-full bg-[#171b22] border border-slate-700/90 focus:border-amber-400 rounded-xl px-3.5 py-3 text-sm text-slate-100 outline-none transition"
              >
                <option value="">Select Title</option>
                {EN_TITLES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-8">
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                ชื่อ - นามสกุล (ภาษาอังกฤษ)
              </label>
              <input
                type="text"
                placeholder="ไม่ต้องใส่คำนำหน้า เช่น Phitchaya Nawang"
                value={formData.fullNameEn}
                onChange={(e) =>
                  setFormData({ ...formData, fullNameEn: e.target.value })
                }
                className="w-full bg-[#171b22] border border-slate-700/90 focus:border-amber-400 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition"
              />
            </div>
          </div>

          {/* เบอร์โทรศัพท์ติดต่อ */}
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5">
              เบอร์โทรศัพท์ติดต่อ <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              required
              placeholder="เช่น 08X-XXX-XXXX"
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              className="w-full bg-[#171b22] border border-slate-700/90 focus:border-amber-400 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition"
            />
          </div>

          {/* ระดับชั้น + ห้องเรียน */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                ระดับชั้น <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={formData.gradeLevel}
                onChange={(e) =>
                  setFormData({ ...formData, gradeLevel: e.target.value })
                }
                className="w-full bg-[#171b22] border border-slate-700/90 focus:border-amber-400 rounded-xl px-3.5 py-3 text-sm text-slate-100 outline-none transition"
              >
                {availableGrades.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                ห้องเรียน <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="เช่น 1"
                value={formData.classroom}
                onChange={(e) =>
                  setFormData({ ...formData, classroom: e.target.value })
                }
                className="w-full bg-[#171b22] border border-slate-700/90 focus:border-amber-400 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition"
              />
            </div>
          </div>

          <hr className="border-slate-800/90" />

          {/* 3. รายละเอียดเฉพาะรายการ */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-white">
              3. รายละเอียดสำหรับ {currentEvent.name}
            </h2>

            {currentEvent.requiresVideoLink && (
              <div>
                <label className="block text-xs font-semibold text-amber-200 mb-1.5">
                  ลิงก์คลิปวิดีโอ / ผลงาน (Google Drive / YouTube){' '}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://drive.google.com/... หรือ https://youtu.be/..."
                  value={formData.videoLink}
                  onChange={(e) =>
                    setFormData({ ...formData, videoLink: e.target.value })
                  }
                  className="w-full bg-[#171b22] border border-amber-400/40 focus:border-amber-400 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  หมายเหตุ: กรุณาตั้งค่าสิทธิ์ไฟล์ใน Google Drive เป็น
                  &ldquo;ทุกคนที่มีลิงก์ดูได้&rdquo;
                </p>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                หมายเหตุเพิ่มเติม (ถ้ามี)
              </label>
              <input
                type="text"
                placeholder={currentEvent.notePlaceholder}
                value={formData.note}
                onChange={(e) =>
                  setFormData({ ...formData, note: e.target.value })
                }
                className="w-full bg-[#171b22] border border-slate-700/90 focus:border-amber-400 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition"
              />
            </div>
          </div>

          <hr className="border-slate-800/90" />

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
            <span className="text-xs text-slate-400">
              The Masquerade of Christmas 2026 • Foreign Languages Department •
              NWS
            </span>
            <button
              type="submit"
              disabled={loading}
              className="bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-[0_0_20px_rgba(220,38,38,0.35)] transition cursor-pointer"
            >
              {loading ? 'กำลังส่งข้อมูล...' : 'ยืนยันการสมัครแข่งขัน'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
