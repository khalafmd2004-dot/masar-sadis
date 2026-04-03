/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  BookOpen, 
  CheckCircle2, 
  Circle, 
  Trophy, 
  ChevronRight, 
  ChevronLeft,
  RotateCcw,
  GraduationCap,
  TrendingUp,
  AlertCircle,
  CheckSquare,
  ListChecks,
  BarChart3,
  Sparkles,
  Loader2,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { GoogleGenAI } from "@google/genai";
import Markdown from 'react-markdown';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Data Structure ---
const SUBJECTS_DATA = [
  {
    id: 'islamic',
    name: 'التربية الإسلامية',
    color: '#10b981',
    units: [
      { id: 'i1', name: 'الوحدة الأولى', topics: ['سورة البقرة', 'أصحاب الكهف', 'التعاون بين المسلمين', 'نظام الأسرة', 'النهي عن الغضب'] },
      { id: 'i2', name: 'الوحدة الثانية', topics: ['سورة آل عمران', 'مريم بنت عمران', 'الناجون يوم القيامة', 'حقوق الزوجين', 'قصص وعبر'] },
      { id: 'i3', name: 'الوحدة الثالثة', topics: ['سورة النساء', 'موسى والعبد الصالح', 'محاسبة النفس', 'نظرة عامة للنظام الاقتصادي', 'الرجولة'] },
      { id: 'i4', name: 'الوحدة الرابعة', topics: ['سورة الإسراء', 'شعيب عليه السلام', 'في الجهاد وكرامة المجاهد', 'الوظائف الاقتصادية', 'التكبر'] },
      { id: 'i5', name: 'الوحدة الخامسة', topics: ['سورة الأنبياء', 'نبأ الفاسق', 'حسن الخلق', 'التسامح والتعايش السلمي', 'القناعة'] },
      { id: 'i6', name: 'أحكام التلاوة', topics: ['النون الساكنة والتنوين', 'الإظهار', 'الإقلاب', 'الإدغام', 'الإخفاء'] },
    ]
  },
  {
    id: 'arabic',
    name: 'اللغة العربية',
    color: '#3b82f6',
    units: [
      { id: 'a1', name: 'القواعد', topics: ['الاستفهام', 'النفي', 'التقديم والتأخير', 'التوكيد', 'النداء', 'التعجب', 'المدح والذم', 'التمني والترجي', 'العرض والتحضيض', 'التحذير والإغراء'] },
      { id: 'a2', name: 'الأدب (الشعر)', topics: ['الأدب الحديث', 'مدرسة الإحياء', 'محمد سعيد الحبوبي', 'علي الشرقي', 'حافظ إبراهيم', 'الجواهري', 'مدرسة المهجر', 'ميخائيل نعمة', 'مدرسة الشعر الحر', 'بدر شاكر السياب', 'أدونيس'] },
      { id: 'a3', name: 'الأدب (النثر)', topics: ['شعر القضية الفلسطينية', 'فدوى طوقان', 'محمود درويش', 'المسرحية', 'محمد علي الخفاجي', 'النثر وفنونه', 'القصة القصيرة', 'فؤاد التكرلي', 'الرواية', 'المقالة', 'علي جواد الطاهر', 'فن السيرة', 'طه حسين'] },
    ]
  },
  {
    id: 'english',
    name: 'اللغة الإنجليزية',
    color: '#8b5cf6',
    units: [
      { id: 'e1', name: 'Unit 1', topics: ['My toe is bleeding', 'I was ice skating', 'Phrasal verbs', 'Giving advice', 'Used to'] },
      { id: 'e2', name: 'Unit 2', topics: ['Law and order', 'Police duties', 'Airport security', 'Applying for a job', 'Military jobs', 'Passive voice'] },
      { id: 'e3', name: 'Unit 3', topics: ['Tourist industry', 'Conditionals (0, 1)', 'Conditionals (2)', 'Reported speech', 'I wish / If only'] },
      { id: 'e4', name: 'Unit 4', topics: ['Review Units 1-3', 'How to be the best'] },
      { id: 'e5', name: 'Unit 5', topics: ['Sightseeing', 'Present perfect', 'Relative clauses', 'Writing practice'] },
      { id: 'e6', name: 'Unit 6', topics: ['Banking', 'Passive voice (Advanced)', 'Meet a banker'] },
      { id: 'e7', name: 'Unit 7', topics: ['Word building', 'Future forms', 'Future in the past', 'Library'] },
      { id: 'e8', name: 'Unit 8', topics: ['Natural resources', 'Recycling', 'Renewable energy'] },
    ]
  },
  {
    id: 'math',
    name: 'الرياضيات',
    color: '#f59e0b',
    units: [
      { id: 'm1', name: 'الفصل الأول', topics: ['الأعداد المركبة', 'العمليات على الأعداد المركبة', 'الجذور التربيعية', 'ديموافر'] },
      { id: 'm2', name: 'الفصل الثاني', topics: ['القطع المكافئ', 'القطع الناقص', 'القطع الزائد', 'انسحاب المحاور'] },
      { id: 'm3', name: 'الفصل الثالث', topics: ['المعدلات المرتبطة', 'مبرهنة رول والقيمة المتوسطة', 'اختبارات المشتقة', 'رسم الدوال', 'تطبيقات عملية'] },
      { id: 'm4', name: 'الفصل الرابع', topics: ['التكامل المحدد', 'التكامل غير المحدد', 'المساحات', 'الحجوم الدورانية'] },
      { id: 'm5', name: 'الفصل الخامس', topics: ['المعادلات التفاضلية الاعتيادية', 'فصل المتغيرات', 'المعادلات المتجانسة'] },
      { id: 'm6', name: 'الفصل السادس', topics: ['الهندسة الفضائية', 'الزاوية الزوجية', 'المستويات المتعامدة'] },
    ]
  },
  {
    id: 'biology',
    name: 'الأحياء',
    color: '#ef4444',
    units: [
      { id: 'b1', name: 'الفصل الأول', topics: ['الخلية', 'العضيات الحية', 'الأنشطة الخلوية', 'انقسام الخلية'] },
      { id: 'b2', name: 'الفصل الثاني', topics: ['الأنسجة النباتية', 'الأنسجة الحيوانية', 'النسيج الضام', 'النسيج العصبي'] },
      { id: 'b3', name: 'الفصل الثالث', topics: ['التكاثر في الفيروسات', 'التكاثر في النباتات', 'التكاثر في الحيوانات', 'التكاثر في الإنسان'] },
      { id: 'b4', name: 'الفصل الرابع', topics: ['التكوين الجنيني', 'التوائم', 'الخلايا الجذعية'] },
      { id: 'b5', name: 'الفصل الخامس', topics: ['الوراثة المندلية', 'الوراثة البشرية', 'الطفرات', 'الهندسة الوراثية'] },
    ]
  },
  {
    id: 'chemistry',
    name: 'الكيمياء',
    color: '#06b6d4',
    units: [
      { id: 'c1', name: 'الفصل الأول', topics: ['الثرموداينمك', 'قانون هيس', 'طاقة كبس الحرة'] },
      { id: 'c2', name: 'الفصل الثاني', topics: ['الاتزان الكيميائي', 'ثابت الاتزان', 'قاعدة لوشاتليه'] },
      { id: 'c3', name: 'الفصل الثالث', topics: ['الاتزان الأيوني', 'الحوامض والقواعد', 'محلول بفر', 'الذوبانية'] },
      { id: 'c4', name: 'الفصل الرابع', topics: ['الكيمياء الكهربائية', 'الخلايا الكلفانية', 'قوانين فاراداي', 'معادلة نيرنست'] },
      { id: 'c5', name: 'الفصل الخامس', topics: ['الكيمياء التناسقية', 'نظرية اصرة التكافؤ'] },
      { id: 'c6', name: 'الفصل السادس', topics: ['التحليل الكيميائي', 'التحليل الحجمي', 'التسحيح'] },
      { id: 'c7', name: 'الفصل السابع', topics: ['الكيمياء العضوية', 'هاليدات الالكيل', 'الكحولات', 'الايثرات'] },
      { id: 'c8', name: 'الفصل الثامن', topics: ['الكيمياء الحياتية', 'الكاربوهيدرات', 'البروتينات'] },
    ]
  },
  {
    id: 'physics',
    name: 'الفيزياء',
    color: '#6366f1',
    units: [
      { id: 'p1', name: 'الفصل الأول', topics: ['المتسعات', 'ربط التوازي والتوالي', 'الطاقة المختزنة'] },
      { id: 'p2', name: 'الفصل الثاني', topics: ['الحث الكهرومغناطيسي', 'قانون فاراداي', 'قانون لنز', 'المولدات'] },
      { id: 'p3', name: 'الفصل الثالث', topics: ['التيار المتناوب', 'دوائر الرنين', 'عامل القدرة'] },
      { id: 'p4', name: 'الفصل الرابع', topics: ['الموجات الكهرومغناطيسية', 'الارسال والتسلم'] },
      { id: 'p5', name: 'الفصل الخامس', topics: ['البصريات الفيزيائية', 'تداخل الضوء', 'الاستقطاب'] },
      { id: 'p6', name: 'الفصل السادس', topics: ['الفيزياء الحديثة', 'الظاهرة الكهروضوئية', 'مبدأ اللادقة'] },
      { id: 'p7', name: 'الفصل السابع', topics: ['إلكترونيات الحالة الصلبة', 'الترانزستور'] },
      { id: 'p8', name: 'الفصل الثامن', topics: ['الأطياف الذرية', 'الليزر والميزر'] },
      { id: 'p9', name: 'الفصل التاسع', topics: ['الفيزياء النووية', 'النشاط الاشعاعي'] },
    ]
  }
];

// --- Components ---

const ProgressBar = ({ progress, color }: { progress: number, color: string }) => (
  <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
    <motion.div 
      initial={{ width: 0 }}
      animate={{ width: `${progress}%` }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="h-full rounded-full"
      style={{ backgroundColor: color }}
    />
  </div>
);

export default function App() {
  const [view, setView] = useState<'intro' | 'assessment' | 'report'>('intro');
  const [currentSubjectIndex, setCurrentSubjectIndex] = useState(0);
  const [completedTopics, setCompletedTopics] = useState<Record<string, boolean>>({});
  const [aiAdvice, setAiAdvice] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Load progress from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('study-progress');
    if (saved) {
      try {
        setCompletedTopics(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse progress", e);
      }
    }
  }, []);

  // Save progress to localStorage
  useEffect(() => {
    localStorage.setItem('study-progress', JSON.stringify(completedTopics));
  }, [completedTopics]);

  const toggleTopic = (subjectId: string, unitId: string, topic: string) => {
    const key = `${subjectId}-${unitId}-${topic}`;
    setCompletedTopics(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const toggleFullUnit = (subjectId: string, unitId: string, topics: string[], markAs: boolean) => {
    const newProgress = { ...completedTopics };
    topics.forEach(topic => {
      newProgress[`${subjectId}-${unitId}-${topic}`] = markAs;
    });
    setCompletedTopics(newProgress);
  };

  const calculateSubjectProgress = (subjectId: string) => {
    const subject = SUBJECTS_DATA.find(s => s.id === subjectId);
    if (!subject) return 0;
    
    let total = 0;
    let completed = 0;
    
    subject.units.forEach(unit => {
      unit.topics.forEach(topic => {
        total++;
        if (completedTopics[`${subjectId}-${unit.id}-${topic}`]) {
          completed++;
        }
      });
    });
    
    return total === 0 ? 0 : Math.round((completed / total) * 100);
  };

  const totalProgress = useMemo(() => {
    let total = 0;
    let completed = 0;
    
    SUBJECTS_DATA.forEach(subject => {
      subject.units.forEach(unit => {
        unit.topics.forEach(topic => {
          total++;
          if (completedTopics[`${subject.id}-${unit.id}-${topic}`]) {
            completed++;
          }
        });
      });
    });
    
    return total === 0 ? 0 : Math.round((completed / total) * 100);
  }, [completedTopics]);

  const generateAIAdvice = async () => {
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const progressSummary = SUBJECTS_DATA.map(s => {
        const p = calculateSubjectProgress(s.id);
        return `${s.name}: ${p}%`;
      }).join(', ');

      const prompt = `أنا طالب في السادس العلمي في العراق (منهج 2026). هذه هي نسب إنجازي في المواد: ${progressSummary}. الإنجاز الكلي هو ${totalProgress}%. 
      يرجى تقديم نصيحة دراسية مفصلة وطويلة جداً (أكثر من 500 كلمة) تتضمن:
      1. تحليل لمستواي الحالي بناءً على هذه النسب.
      2. خطة دراسية مقترحة للمواد التي فيها نقص.
      3. نصائح نفسية للتعامل مع ضغط السادس.
      4. كيفية مراجعة المواد التي تم إنجازها لضمان عدم النسيان.
      5. نصائح خاصة بالمنهج العراقي الجديد والأسئلة الوزارية.
      اجعل الأسلوب تحفيزياً ومهنياً باللغة العربية الفصحى. استخدم تنسيق Markdown.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      setAiAdvice(response.text || "عذراً، لم أتمكن من توليد النصيحة حالياً.");
    } catch (error) {
      console.error("AI Generation Error:", error);
      setAiAdvice("حدث خطأ أثناء محاولة توليد النصيحة. يرجى التأكد من اتصالك بالإنترنت.");
    } finally {
      setIsGenerating(false);
    }
  };

  const currentSubject = SUBJECTS_DATA[currentSubjectIndex];

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-brand-100 pb-12 overflow-x-hidden" dir="rtl">
      {/* Background Decoration */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[10%] -right-[10%] w-[40%] h-[40%] bg-brand-200/20 blur-[120px] rounded-full" />
        <div className="absolute -bottom-[10%] -left-[10%] w-[40%] h-[40%] bg-amber-100/20 blur-[120px] rounded-full" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-slate-200/50">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-brand-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-brand-500/30 transform -rotate-3">
              <GraduationCap className="w-7 h-7" />
            </div>
            <div>
              <h1 className="font-serif font-bold text-xl leading-tight text-slate-900">مساري الدراسي</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">السادس العلمي • 2026</p>
            </div>
          </div>
          
          {view !== 'intro' && (
            <div className="flex items-center gap-3 bg-white/50 px-4 py-2 rounded-2xl border border-slate-200/50 shadow-sm">
              <div className="text-right hidden sm:block">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">التقدم الكلي</p>
                <p className="text-sm font-black text-brand-600">{totalProgress}%</p>
              </div>
              <div className="w-16 bg-slate-200 rounded-full h-2 overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${totalProgress}%` }}
                  className="bg-brand-600 h-full rounded-full shadow-[0_0_8px_rgba(99,102,241,0.5)]" 
                />
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12 relative z-10">
        <AnimatePresence mode="wait">
          {view === 'intro' ? (
            <motion.div 
              key="intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center space-y-12 py-12"
            >
              <div className="space-y-6">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", damping: 12 }}
                  className="w-32 h-32 bg-white rounded-[40px] flex items-center justify-center text-brand-600 mx-auto shadow-2xl shadow-brand-500/10 border border-brand-50 relative"
                >
                  <Trophy className="w-16 h-16" />
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-amber-400 rounded-full flex items-center justify-center text-white shadow-lg animate-bounce">
                    <Sparkles className="w-4 h-4" />
                  </div>
                </motion.div>
                <h2 className="text-5xl font-serif font-bold text-slate-900 leading-tight">ارسم طريقك نحو <span className="text-brand-600 italic">القمة</span></h2>
                <p className="text-lg text-slate-500 max-w-xl mx-auto leading-relaxed">
                  أداة ذكية مصممة لطلاب السادس العلمي في العراق لتقييم مستواهم الدراسي والحصول على خطة عمل مخصصة مدعومة بالذكاء الاصطناعي.
                </p>
              </div>

              <div className="flex flex-col items-center gap-6">
                <button 
                  onClick={() => setView('assessment')}
                  className="btn-primary text-lg px-10 py-5 group"
                >
                  ابدأ رحلة التقييم
                  <ArrowLeft className="w-6 h-6 transition-transform group-hover:-translate-x-1" />
                </button>
                <div className="flex items-center gap-8 text-slate-400 text-sm font-medium">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-500" />
                    <span>تقييم شامل</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-500" />
                    <span>نصيحة ذكية</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-500" />
                    <span>خطة مراجعة</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : view === 'assessment' ? (
            <motion.div 
              key="assessment"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-10"
            >
              {/* Subject Progress Header */}
              <div className="glass-card p-8 rounded-[32px] flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                  <motion.div 
                    layoutId={`subject-icon-${currentSubject.id}`}
                    className="w-20 h-20 rounded-3xl flex items-center justify-center text-white shadow-2xl"
                    style={{ 
                      backgroundColor: currentSubject.color,
                      boxShadow: `0 20px 40px -10px ${currentSubject.color}66`
                    }}
                  >
                    <BookOpen className="w-10 h-10" />
                  </motion.div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px] font-bold uppercase tracking-widest">المادة {currentSubjectIndex + 1} / {SUBJECTS_DATA.length}</span>
                    </div>
                    <h2 className="text-3xl font-serif font-bold text-slate-900">{currentSubject.name}</h2>
                  </div>
                </div>
                <div className="flex flex-col items-center md:items-end">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">نسبة الإنجاز</p>
                  <div className="flex items-center gap-4">
                    <span className="text-4xl font-black" style={{ color: currentSubject.color }}>{calculateSubjectProgress(currentSubject.id)}%</span>
                    <div className="w-24 h-3 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${calculateSubjectProgress(currentSubject.id)}%` }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: currentSubject.color }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Units List */}
              <div className="space-y-8">
                {currentSubject.units.map((unit, unitIdx) => {
                  const unitTopics = unit.topics;
                  const completedInUnit = unitTopics.filter(t => completedTopics[`${currentSubject.id}-${unit.id}-${t}`]).length;
                  const isUnitFull = completedInUnit === unitTopics.length;

                  return (
                    <motion.div 
                      key={unit.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: unitIdx * 0.1 }}
                      className="bg-white rounded-[32px] shadow-sm border border-slate-200/60 overflow-hidden group hover:shadow-xl hover:shadow-slate-200/30 transition-all duration-500"
                    >
                      <div className="bg-slate-50/50 px-8 py-6 border-b border-slate-100 flex flex-wrap justify-between items-center gap-4">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                            isUnitFull ? "bg-green-100 text-green-600" : "bg-slate-200 text-slate-400"
                          )}>
                            {isUnitFull ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800 text-xl">{unit.name}</h4>
                            <p className="text-xs font-medium text-slate-400">{completedInUnit} من {unitTopics.length} مواضيع مكتملة</p>
                          </div>
                        </div>
                        <button
                          onClick={() => toggleFullUnit(currentSubject.id, unit.id, unitTopics, !isUnitFull)}
                          className={cn(
                            "flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all active:scale-95",
                            isUnitFull 
                              ? "bg-green-50 text-green-700 hover:bg-green-100 border border-green-200" 
                              : "bg-brand-50 text-brand-700 hover:bg-brand-100 border border-brand-100"
                          )}
                        >
                          {isUnitFull ? <RotateCcw className="w-4 h-4" /> : <CheckSquare className="w-4 h-4" />}
                          {isUnitFull ? "إلغاء الإكمال" : "إكمال الفصل كاملاً"}
                        </button>
                      </div>
                      <div className="p-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {unitTopics.map((topic) => {
                          const isCompleted = completedTopics[`${currentSubject.id}-${unit.id}-${topic}`];
                          return (
                            <button
                              key={topic}
                              onClick={() => toggleTopic(currentSubject.id, unit.id, topic)}
                              className={cn(
                                "flex items-center gap-4 p-5 rounded-2xl transition-all text-right border relative overflow-hidden group/topic",
                                isCompleted 
                                  ? "bg-brand-50/30 border-brand-100 text-brand-900" 
                                  : "bg-white border-slate-100 text-slate-600 hover:border-brand-200 hover:bg-brand-50/10"
                              )}
                            >
                              <div className={cn(
                                "w-6 h-6 rounded-lg flex items-center justify-center transition-all shrink-0",
                                isCompleted 
                                  ? "bg-brand-600 text-white shadow-lg shadow-brand-500/30" 
                                  : "bg-slate-100 text-slate-300 group-hover/topic:bg-brand-100 group-hover/topic:text-brand-400"
                              )}>
                                {isCompleted && <CheckCircle2 className="w-4 h-4" />}
                              </div>
                              <span className="text-sm font-semibold leading-tight">{topic}</span>
                              {isCompleted && (
                                <motion.div 
                                  layoutId={`check-bg-${currentSubject.id}-${unit.id}-${topic}`}
                                  className="absolute inset-0 bg-brand-500/5 pointer-events-none" 
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between pt-8">
                <button 
                  onClick={() => setCurrentSubjectIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentSubjectIndex === 0}
                  className="btn-secondary px-8 py-4 disabled:opacity-20"
                >
                  <ArrowRight className="w-5 h-5" />
                  المادة السابقة
                </button>

                {currentSubjectIndex === SUBJECTS_DATA.length - 1 ? (
                  <button 
                    onClick={() => setView('report')}
                    className="btn-primary bg-green-600 hover:bg-green-700 shadow-green-500/20 px-10 py-4"
                  >
                    إنهاء التقييم وعرض التقرير
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                ) : (
                  <button 
                    onClick={() => setCurrentSubjectIndex(prev => Math.min(SUBJECTS_DATA.length - 1, prev + 1))}
                    className="btn-primary px-10 py-4"
                  >
                    المادة التالية
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="report"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              {/* Final Score Card */}
              <div className="bg-white p-12 rounded-[48px] shadow-2xl shadow-slate-200/50 border border-slate-100 text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-400 via-brand-600 to-brand-400" />
                
                <div className="w-56 h-56 mx-auto relative mb-8">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Completed', value: totalProgress },
                          { name: 'Remaining', value: 100 - totalProgress }
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={70}
                        outerRadius={90}
                        paddingAngle={10}
                        dataKey="value"
                        startAngle={90}
                        endAngle={-270}
                        stroke="none"
                      >
                        <Cell fill="url(#brandGradient)" />
                        <Cell fill="#f1f5f9" />
                      </Pie>
                      <defs>
                        <linearGradient id="brandGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366f1" />
                          <stop offset="100%" stopColor="#4f46e5" />
                        </linearGradient>
                      </defs>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <span className="text-6xl font-black text-brand-600 tracking-tighter">{totalProgress}%</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">إنجاز كلي</span>
                  </div>
                </div>

                <div className="max-w-md mx-auto space-y-4">
                  <h2 className="text-4xl font-serif font-bold text-slate-900">أحسنت يا بطل!</h2>
                  <p className="text-slate-500 leading-relaxed">
                    لقد أتممت تقييم جميع المواد الدراسية. إليك ملخص سريع لمستواك الحالي قبل الانتقال إلى النصيحة الذكية.
                  </p>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-10">
                  {SUBJECTS_DATA.map(s => (
                    <div key={s.id} className="p-5 rounded-3xl bg-slate-50 border border-slate-100 group hover:bg-white hover:shadow-lg hover:border-brand-100 transition-all duration-300">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-2">{s.name}</p>
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-xl font-black" style={{ color: s.color }}>{calculateSubjectProgress(s.id)}%</span>
                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: s.color }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Advice Section */}
              <div className="bg-white rounded-[48px] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
                <div className="bg-slate-900 p-10 text-white flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 bg-brand-600 rounded-[32px] flex items-center justify-center shadow-2xl shadow-brand-500/40 transform rotate-3">
                      <Sparkles className="w-10 h-10 text-white" />
                    </div>
                    <div>
                      <h3 className="text-3xl font-serif font-bold">خارطة الطريق الذكية</h3>
                      <p className="text-slate-400 text-sm mt-1">تحليل معمق لمستواك وتوصيات مخصصة من Gemini AI</p>
                    </div>
                  </div>
                  {!aiAdvice && !isGenerating && (
                    <button 
                      onClick={generateAIAdvice}
                      className="btn-primary bg-white text-slate-900 hover:bg-slate-100 px-8 py-4 shadow-none"
                    >
                      توليد النصيحة الآن
                      <Sparkles className="w-5 h-5 text-brand-600" />
                    </button>
                  )}
                </div>

                <div className="p-10 bg-[#fcfcfd]">
                  {isGenerating ? (
                    <div className="py-24 flex flex-col items-center justify-center space-y-6 text-slate-400">
                      <div className="relative">
                        <Loader2 className="w-16 h-16 animate-spin text-brand-600" />
                        <div className="absolute inset-0 blur-xl bg-brand-500/20 animate-pulse" />
                      </div>
                      <div className="text-center space-y-2">
                        <p className="text-xl font-serif font-bold text-slate-800">جاري صياغة نصيحتك المخصصة...</p>
                        <p className="text-sm">نقوم بتحليل نقاط القوة والضعف في مسارك الدراسي</p>
                      </div>
                    </div>
                  ) : aiAdvice ? (
                    <div className="bg-white p-10 rounded-[32px] border border-slate-100 shadow-inner">
                      <div className="markdown-body">
                        <Markdown>{aiAdvice}</Markdown>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-16 space-y-6">
                      <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-300">
                        <BarChart3 className="w-10 h-10" />
                      </div>
                      <p className="text-slate-400 max-w-sm mx-auto">اضغط على الزر أعلاه للحصول على نصيحة دراسية مفصلة وشاملة تساعدك في تنظيم وقتك ومراجعتك.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-center gap-6">
                <button 
                  onClick={() => {
                    setCurrentSubjectIndex(0);
                    setView('assessment');
                  }}
                  className="btn-secondary px-10 py-5"
                >
                  <RotateCcw className="w-5 h-5" />
                  إعادة التقييم من جديد
                </button>
                <button 
                  onClick={() => window.print()}
                  className="btn-primary bg-slate-900 hover:bg-black px-10 py-5 shadow-slate-900/20"
                >
                  حفظ التقرير كـ PDF
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-20 py-12 border-t border-slate-200/50 text-center space-y-4">
        <div className="flex items-center justify-center gap-2 text-slate-400">
          <GraduationCap className="w-5 h-5" />
          <span className="font-serif font-bold text-slate-600">مساري الدراسي</span>
        </div>
        <p className="text-slate-400 text-xs font-medium">تم التطوير بكل حب لمساعدة طلبة السادس العلمي في العراق 🇮🇶</p>
        <div className="flex justify-center gap-4 text-[10px] font-bold text-slate-300 uppercase tracking-widest">
          <span>دقة</span>
          <span>•</span>
          <span>تحفيز</span>
          <span>•</span>
          <span>نجاح</span>
        </div>
      </footer>
    </div>
  );
}
