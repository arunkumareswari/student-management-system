import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { studentService } from '@/services/studentService';
import { marksService } from '@/services/marksService';
import { Student } from '@/types/student.types';
import { StudentMarksDetail } from '@/types/course.types';
import { Button } from '@/components/common/Button';
import toast from 'react-hot-toast';
import {
    Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell,
    LineChart, Line
} from 'recharts';
import {
    ArrowLeft, Calculator, BookOpen, AlertCircle, Award, TrendingUp, Zap,
    ChevronRight, GraduationCap, Star, Activity, Target
} from 'lucide-react';

export const InternalMarksView: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [student, setStudent] = useState<Student | null>(null);
    const [marks, setMarks] = useState<StudentMarksDetail[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'analysis' | 'matrix'>('analysis');
    const [selectedSemester, setSelectedSemester] = useState<string>("1");
    const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);

    useEffect(() => {
        if (id) {
            fetchData();
        }
    }, [id, selectedSemester]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [studentData, marksData] = await Promise.all([
                studentService.getStudent(Number(id)),
                marksService.getStudentSemesterMarks(Number(id), selectedSemester)
            ]);
            setStudent(studentData);

            let finalMarks = marksData;

            // Enhance marks with correct scaling logic
            const enhancedMarks = finalMarks.map(m => {
                const i1 = Number(m.internal_1 || 0);
                const i2 = Number(m.internal_2 || 0);
                const i3 = Number(m.internal_3 || 0); // Raw Model Exam (Max 75)
                
                // Calculation Logic (Best of Two CIAs):
                const ciaScore = Math.max(i1, i2) / 5; // Best of two (Max 25 -> 5)
                const modelScore = i3 / 15; // Max 75 -> 5
                
                return {
                    ...m,
                    model_exam: i3, 
                    ciaScore: ciaScore,
                    modelScore: modelScore
                };
            });

            setMarks(enhancedMarks);
            setSelectedCourseId(null); // Reset course selection when semester changes
        } catch (error) {
            toast.error('Failed to fetch marks details');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (!student) return (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-500">
            <AlertCircle className="w-12 h-12 mb-4 opacity-20" />
            <p className="font-bold uppercase tracking-widest text-xs">Student record not identified</p>
        </div>
    );

    // Filter marks based on selection
    const filteredMarksForChart = selectedCourseId
        ? marks.filter(m => m.id === selectedCourseId)
        : marks;

    const hasMarks = marks.length > 0;
    const hasFilteredMarks = filteredMarksForChart.length > 0;

    // Aggregate Data for Radar Chart (Component Mastery)
    const masteryData = hasFilteredMarks ? [
        { subject: 'Assignment', A: (filteredMarksForChart.reduce((sum, m) => sum + (Number(m.assignment) || 0), 0) / filteredMarksForChart.length) || 0, fullMark: 5 },
        { subject: 'Seminar', A: (filteredMarksForChart.reduce((sum, m) => sum + (Number(m.seminar) || 0), 0) / filteredMarksForChart.length) || 0, fullMark: 5 },
        { subject: 'Attendance', A: (filteredMarksForChart.reduce((sum, m) => sum + (Number(m.attendance) || 0), 0) / filteredMarksForChart.length) || 0, fullMark: 5 },
        {
            subject: 'CIA (Best)', A: (filteredMarksForChart.reduce((sum, m) => {
                const bestOfTwo = Math.max(Number(m.internal_1) || 0, Number(m.internal_2) || 0);
                return sum + (bestOfTwo / 5);
            }, 0) / filteredMarksForChart.length) || 0, fullMark: 5
        },
        { subject: 'Model Exam', A: (filteredMarksForChart.reduce((sum, m) => sum + ((Number(m.internal_3) || 0) / 15), 0) / filteredMarksForChart.length) || 0, fullMark: 5 },
    ] : [];

    // CIA Comparison Data
    const ciaComparisonData = hasFilteredMarks ? filteredMarksForChart.map(m => ({
        name: m.course_code,
        CIA1: Number(m.internal_1 || 0),
        CIA2: Number(m.internal_2 || 0),
        Model: Number(m.internal_3 || 0)
    })) : [];

    const avgInternal = hasFilteredMarks ? filteredMarksForChart.reduce((sum, m) => sum + Number(m.internal_marks), 0) / filteredMarksForChart.length : 0;

    // Subject colors for multi-line chart
    const subjectColors = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899'];

    // Growth Pulse Data (Progression Chart)
    // When all subjects: each subject gets its own line
    // When single subject: single line
    const pulseData = hasFilteredMarks ? (() => {
        if (!selectedCourseId && marks.length > 1) {
            // Multi-subject: build data points with each subject as a key
            const dataPoints = [
                { name: 'CIA-1' } as Record<string, any>,
                { name: 'CIA-2' } as Record<string, any>,
                { name: 'Model' } as Record<string, any>,
            ];
            marks.forEach(m => {
                dataPoints[0][m.course_code] = Number(m.internal_1) || 0;
                dataPoints[1][m.course_code] = Number(m.internal_2) || 0;
                dataPoints[2][m.course_code] = (Number(m.internal_3) || 0) * (25 / 75); // Scale 75 to 25 for trend consistency
            });
            return dataPoints;
        } else {
            return [
                { name: 'CIA-1', score: (filteredMarksForChart.reduce((sum, m) => sum + (Number(m.internal_1) || 0), 0) / filteredMarksForChart.length) },
                { name: 'CIA-2', score: (filteredMarksForChart.reduce((sum, m) => sum + (Number(m.internal_2) || 0), 0) / filteredMarksForChart.length) },
                { name: 'Model', score: (filteredMarksForChart.reduce((sum, m) => sum + (Number(m.internal_3) || 0), 0) / filteredMarksForChart.length) * (25 / 75) },
            ];
        }
    })() : [];

    // Subject comparison data for bar chart (All Subjects view)
    const subjectComparisonData = hasMarks ? marks.map(m => ({
        name: m.course_code,
        total: Number(m.internal_marks).toFixed(1),
        fullName: m.course_name
    })) : [];

    return (
        <div className="min-h-screen bg-[#f1f5f9]/60 pb-20">
            {/* Top Navigation Bar */}
            <div className="bg-white border-b border-slate-200/80 px-6 py-4 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md bg-white/90">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-500 hover:text-slate-900 border border-slate-200/60"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div className="h-6 w-[1px] bg-slate-200"></div>
                    <div>
                        <h1 className="text-sm font-black text-slate-800 tracking-tight uppercase">
                            Internal Marks Analysis
                        </h1>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{student.full_name} • Academic Year 2024-25</p>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-3 pr-6 border-r border-slate-200">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-100">
                            <BookOpen className="w-4 h-4" />
                        </div>
                        <select
                            className="bg-transparent text-[10px] font-black uppercase text-slate-600 focus:outline-none cursor-pointer appearance-none py-1 pr-6"
                            value={selectedCourseId || ''}
                            onChange={(e) => setSelectedCourseId(e.target.value ? Number(e.target.value) : null)}
                        >
                            <option value="">All Subjects</option>
                            {marks.map(m => (
                                <option key={m.id} value={m.id}>{m.course_code} — {m.course_name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="flex gap-1.5 p-1 bg-slate-100/50 rounded-xl border border-slate-200/60">
                        {[1, 2, 3, 4].map(sem => (
                            <button
                                key={sem}
                                onClick={() => setSelectedSemester(sem.toString())}
                                className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black transition-all ${selectedSemester === sem.toString() ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/40' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                S{sem}
                            </button>
                        ))}
                    </div>
                </div>
            </div>


            <div className="max-w-[1400px] mx-auto px-6 py-8 space-y-8">

                {activeTab === 'analysis' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        <div className="lg:col-span-8 space-y-8">
                            <div className="bg-white rounded-[32px] shadow-xl shadow-slate-200/50 border border-slate-100 p-8 relative overflow-hidden">

                                <div className="flex flex-col mb-8">
                                    <div className="flex items-start gap-5">
                                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-sm shrink-0">
                                            <Target className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-black text-slate-800 tracking-tight">
                                                {selectedCourseId ? 'Performance Overview' : 'Subject Comparison'}
                                            </h3>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
                                                {selectedCourseId ? 'Component Breakdown Analysis' : 'Total Internal Marks by Subject'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {hasFilteredMarks ? (
                                    selectedCourseId ? (
                                        /* Single Subject: Radar Chart with rich mastery cards */
                                        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 items-center">
                                            <div className="xl:col-span-6 h-[420px] w-full relative">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={masteryData}>
                                                        <PolarGrid stroke="#e2e8f0" strokeWidth={1} />
                                                        <PolarAngleAxis dataKey="subject" tick={{ fill: "#64748b", fontSize: 10, fontWeight: '900', letterSpacing: '0.1em' }} />
                                                        <PolarRadiusAxis hide domain={[0, 5]} />
                                                        <defs>
                                                            <linearGradient id="radarGradient" x1="0" y1="0" x2="0" y2="1">
                                                                <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.8} />
                                                                <stop offset="100%" stopColor="#818cf8" stopOpacity={0.3} />
                                                            </linearGradient>
                                                        </defs>
                                                        <Radar name="Performance" dataKey="A" stroke="#4338ca" strokeWidth={4} fill="url(#radarGradient)" fillOpacity={0.7} animationBegin={0} animationDuration={1500} />
                                                    </RadarChart>
                                                </ResponsiveContainer>
                                            </div>

                                            <div className="xl:col-span-6 flex flex-col justify-between gap-3">
                                                {masteryData.map((d, i) => {
                                                    const pct = Math.round((d.A / 5) * 100);
                                                    const colorCls = d.A >= 4.5
                                                        ? { dot: 'bg-emerald-500', bar: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700', icon: 'bg-emerald-50 text-emerald-600 border-emerald-100' }
                                                        : d.A >= 3.5
                                                            ? { dot: 'bg-indigo-500', bar: 'bg-indigo-500', badge: 'bg-indigo-50 text-indigo-700', icon: 'bg-indigo-50 text-indigo-600 border-indigo-100' }
                                                            : { dot: 'bg-amber-500', bar: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700', icon: 'bg-amber-50 text-amber-600 border-amber-100' };
                                                    return (
                                                        <div key={i} className="flex items-center gap-4 px-4 py-3 bg-slate-50/60 rounded-2xl border border-slate-100 hover:bg-white hover:border-slate-200 hover:shadow-sm transition-all duration-300">
                                                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${colorCls.icon}`}>
                                                                <Award className="w-4 h-4" />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-center justify-between mb-1.5">
                                                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{d.subject}</span>
                                                                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${colorCls.badge}`}>{pct}%</span>
                                                                </div>
                                                                <div className="w-full h-1.5 bg-slate-200/60 rounded-full overflow-hidden">
                                                                    <div className={`h-full rounded-full ${colorCls.bar} transition-all duration-700`} style={{ width: `${pct}%` }}></div>
                                                                </div>
                                                            </div>
                                                            <span className="text-base font-black text-slate-800 tracking-tight shrink-0">{d.A.toFixed(1)}<span className="text-[10px] font-bold text-slate-300">/5</span></span>
                                                        </div>
                                                    );
                                                })}

                                                <div className="p-8 bg-slate-900 rounded-[32px] border border-slate-800 shadow-xl relative overflow-hidden">
                                                    <div className="relative z-10">
                                                        <div className="flex items-center gap-3 mb-4">
                                                            <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
                                                            <h4 className="text-[10px] font-black text-indigo-300 uppercase tracking-[0.3em]">Executive Summary</h4>
                                                        </div>
                                                        <div className="flex items-center gap-6">
                                                            <div className="flex flex-col">
                                                                <span className="text-4xl font-black text-white tracking-tightest">{avgInternal.toFixed(1)}</span>
                                                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-1">Internal / 25</span>
                                                            </div>
                                                            <div className="h-12 w-[1px] bg-white/10"></div>
                                                            <p className="text-xs text-indigo-100/70 font-bold leading-relaxed max-w-[200px] uppercase tracking-tighter">
                                                                Student maintains a <span className="text-white text-sm block mt-1">{avgInternal >= 22 ? 'Distinction Achievement' : avgInternal >= 18 ? 'Excellence Standard' : 'Performance Benchmark'}</span>
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        /* All Subjects: Horizontal Bar Comparison */
                                        <div className="h-[420px] w-full">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={subjectComparisonData} layout="vertical" margin={{ left: 20 }}>
                                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                                                    <XAxis type="number" domain={[0, 25]} tick={{ fontSize: 10, fontWeight: 'bold', fill: '#94a3b8' }} />
                                                    <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fontWeight: '900', fill: '#475569', letterSpacing: '0.05em' }} width={80} />
                                                    <Tooltip
                                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '11px' }}
                                                        formatter={(value: any) => [`${value} / 25`, 'Internal Marks']}
                                                    />
                                                    <Bar dataKey="total" radius={[0, 8, 8, 0]} barSize={24}>
                                                        {subjectComparisonData.map((entry, index) => (
                                                            <Cell key={index} fill={subjectColors[index % subjectColors.length]} />
                                                        ))}
                                                    </Bar>
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    )
                                ) : (
                                    <div className="h-[400px] flex flex-col items-center justify-center text-center">
                                        <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100 mb-4 animate-pulse">
                                            <BookOpen className="w-8 h-8 text-slate-200" />
                                        </div>
                                        <h4 className="text-slate-400 font-black uppercase tracking-widest text-sm">Awaiting Analytical Data</h4>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="lg:col-span-4 space-y-8">
                            <div className="bg-white rounded-[32px] shadow-xl shadow-slate-200/50 border border-slate-100 p-8">
                                <div className="flex items-center justify-between mb-8">
                                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">Learning Progression</h3>
                                    <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-sm">
                                        <Activity className="w-5 h-5" />
                                    </div>
                                </div>
                                <div className="h-[250px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={pulseData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 'bold', fill: '#94a3b8' }} />
                                            <Tooltip
                                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px' }}
                                                labelStyle={{ fontWeight: 'black', color: '#1e293b' }}
                                            />
                                            {!selectedCourseId && marks.length > 1 ? (
                                                /* Multi-line: one line per subject */
                                                marks.map((m, i) => (
                                                    <Line
                                                        key={m.id}
                                                        type="monotone"
                                                        dataKey={m.course_code}
                                                        stroke={subjectColors[i % subjectColors.length]}
                                                        strokeWidth={3}
                                                        dot={{ fill: subjectColors[i % subjectColors.length], r: 4, strokeWidth: 2, stroke: '#fff' }}
                                                        activeDot={{ r: 6, strokeWidth: 0 }}
                                                    />
                                                ))
                                            ) : (
                                                /* Single line */
                                                <Line
                                                    type="monotone"
                                                    dataKey="score"
                                                    stroke="#4f46e5"
                                                    strokeWidth={4}
                                                    dot={{ fill: '#4f46e5', r: 5, strokeWidth: 2, stroke: '#fff' }}
                                                    activeDot={{ r: 7, strokeWidth: 0 }}
                                                />
                                            )}
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                                {/* Legend for multi-line */}
                                {!selectedCourseId && marks.length > 1 && (
                                    <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-slate-100">
                                        {marks.map((m, i) => (
                                            <div key={m.id} className="flex items-center gap-1.5">
                                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: subjectColors[i % subjectColors.length] }}></div>
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">{m.course_code}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="bg-white rounded-[32px] shadow-xl shadow-slate-200/50 border border-slate-100 p-8 overflow-hidden relative">
                                <div className="flex items-center justify-between mb-8">
                                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">Internal Exam</h3>
                                    <div className="flex flex-wrap items-center gap-4">
                                        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-slate-300"></div><span className="text-[9px] font-black text-slate-400">CIA1</span></div>
                                        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-indigo-600"></div><span className="text-[9px] font-black text-slate-400">CIA2</span></div>
                                        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500"></div><span className="text-[9px] font-black text-slate-400">Model</span></div>
                                    </div>
                                </div>
                                {hasFilteredMarks ? (
                                    <div className="h-[220px] w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={ciaComparisonData} barGap={8} barCategoryGap="25%">
                                                <XAxis dataKey="name" hide />
                                                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px' }} />
                                                <Bar dataKey="CIA1" fill="#cbd5e1" radius={[8, 8, 0, 0]} barSize={22} />
                                                <Bar dataKey="CIA2" fill="#4f46e5" radius={[8, 8, 0, 0]} barSize={22} />
                                                <Bar dataKey="Model" fill="#10b981" radius={[8, 8, 0, 0]} barSize={22} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : (
                                    <div className="h-[220px] flex items-center justify-center text-[10px] text-slate-300 font-bold uppercase tracking-widest">Duel Neutral</div>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* Matrix Header */}
                        <div className="bg-white/80 backdrop-blur-xl p-8 rounded-[40px] border border-white/60 shadow-ManualCard flex flex-col md:flex-row items-center justify-between gap-8 group">
                            <div className="flex items-center gap-8">
                                <div className="w-20 h-20 bg-slate-900 rounded-[32px] shadow-manual flex items-center justify-center text-white border border-slate-700 relative transition-transform duration-500 group-hover:rotate-6">
                                    <Calculator className="w-10 h-10" />
                                    <div className="absolute inset-0 bg-blue-500/10 blur-2xl rounded-full"></div>
                                </div>
                                <div>
                                    <h3 className="font-black text-slate-900 uppercase text-3xl tracking-tighter leading-none mb-2">Subject Performance Matrix</h3>
                                    <p className="text-[11px] text-slate-400 font-black tracking-[0.2em] uppercase flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div> Formative Assessment Ledger • Semester {selectedSemester}
                                    </p>
                                </div>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                                <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-4 py-2 rounded-2xl border border-indigo-100">Live Ledger View</span>
                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Last Sync: Today, {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                            </div>
                        </div>

                        {/* Subject Grid - The Modern Matrix */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {marks.length === 0 ? (
                                <div className="lg:col-span-2 bg-white/50 backdrop-blur-sm border-2 border-dashed border-slate-200 rounded-[40px] p-24 text-center">
                                    <div className="w-24 h-24 rounded-full bg-slate-100 mx-auto mb-6 flex items-center justify-center">
                                        <AlertCircle className="w-10 h-10 text-slate-300" />
                                    </div>
                                    <h4 className="text-xl font-black text-slate-400 uppercase tracking-tighter mb-2">No Records Ingested</h4>
                                    <p className="text-xs text-slate-300 font-bold uppercase tracking-widest">System awaiting faculty input for this term</p>
                                </div>
                            ) : (
                                marks.map((m) => {
                                    const bestCiaOfTwo = Math.max(Number(m.internal_1) || 0, Number(m.internal_2) || 0) / 5;
                                    const modelConv = (Number(m.internal_3) || 0) / 15;
                                    const total = Number(m.internal_marks);

                                    return (
                                        <div key={m.id} className="bg-white rounded-[40px] border border-slate-100 shadow-ManualCard hover:shadow-ManualHover transition-all duration-500 group/subject overflow-hidden relative">
                                            {/* Decorative indicator */}
                                            <div className={`absolute top-0 right-0 w-32 h-32 blur-[60px] opacity-20 -mr-16 -mt-16 transition-opacity duration-700 pointer-events-none ${total >= 22 ? 'bg-emerald-500' : total >= 18 ? 'bg-indigo-500' : 'bg-amber-500'}`}></div>

                                            <div className="p-8 relative z-10">
                                                <div className="flex justify-between items-start mb-10">
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <div className="px-3 py-1 bg-indigo-50 rounded-lg border border-indigo-100">
                                                                <span className="text-[10px] font-black text-indigo-700 tracking-widest">{m.course_code}</span>
                                                            </div>
                                                            <div className="px-3 py-1 bg-slate-50 rounded-lg border border-slate-100">
                                                                <span className="text-[10px] font-black text-slate-500 tracking-widest uppercase">Theory/Lab</span>
                                                            </div>
                                                        </div>
                                                        <h4 className="text-2xl font-black text-slate-900 tracking-tightest group-hover/subject:text-indigo-600 transition-colors uppercase leading-none">{m.course_name}</h4>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className={`text-4xl font-black tracking-tightest ${total >= 22 ? 'text-emerald-600' : total >= 18 ? 'text-indigo-600' : 'text-amber-600'}`}>
                                                            {total.toFixed(1)}
                                                        </div>
                                                        <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mt-1">Total Internal / 25</p>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-5 gap-4">
                                                    {[
                                                        { label: 'CIA', val: bestCiaOfTwo, max: 5, icon: Target, color: 'indigo' },
                                                        { label: 'MODEL', val: modelConv, max: 5, icon: Calculator, color: 'blue' },
                                                        { label: 'ASSIGN', val: m.assignment || 0, max: 5, icon: BookOpen, color: 'emerald' },
                                                        { label: 'SEM', val: m.seminar || 0, max: 5, icon: Star, color: 'amber' },
                                                        { label: 'ATTEN', val: m.attendance || 0, max: 5, icon: Activity, color: 'rose' },
                                                    ].map((comp, cIdx) => (
                                                        <div key={cIdx} className="bg-slate-50/50 rounded-2xl p-3 border border-slate-100 group-hover/subject:bg-white group-hover/subject:border-slate-200 transition-all text-center">
                                                            <comp.icon className={`w-3.5 h-3.5 mx-auto mb-2 text-${comp.color}-500 opacity-60`} />
                                                            <div className="text-sm font-black text-slate-800">{(comp.val).toFixed(1)}</div>
                                                            <div className="text-[8px] text-slate-400 font-black tracking-widest mt-0.5 uppercase">{comp.label}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Bottom bar with individual CIA data points */}
                                            <div className="px-8 py-5 bg-slate-50/50 border-t border-slate-100/50 flex items-center justify-between group-hover/subject:bg-indigo-50/20 transition-all">
                                                <div className="flex gap-6 items-center">
                                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">CIA Trace:</span>
                                                    <div className="flex gap-4">
                                                        <div className="flex flex-col">
                                                            <span className="text-[10px] font-black text-slate-800">{m.internal_1 || '-'}</span>
                                                            <span className="text-[7px] font-bold text-slate-400 uppercase tracking-tight">CIA 1</span>
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-[10px] font-black text-slate-800">{m.internal_2 || '-'}</span>
                                                            <span className="text-[7px] font-bold text-slate-400 uppercase tracking-tight">CIA 2</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${total >= 15 ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'}`}>
                                                        {total >= 15 ? 'Qualified' : 'Requires Review'}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Professional Footer */}
                        <div className="p-10 bg-slate-900 rounded-[40px] border border-slate-800 shadow-2xl relative overflow-hidden group/footer">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-blue-500 to-indigo-500 opacity-30"></div>
                            <div className="flex flex-col lg:flex-row items-center justify-between gap-10">
                                <div className="flex items-center gap-8">
                                    <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                                        <Award className="w-7 h-7 text-indigo-400" />
                                    </div>
                                    <div>
                                        <h5 className="text-white font-black uppercase text-sm tracking-widest mb-1">Academic Integrity Statement</h5>
                                        <p className="text-slate-400 text-[10px] font-semibold tracking-wide max-w-lg leading-relaxed uppercase">
                                            This performance matrix is a certified record of student internal assessments.
                                            Calculations follow institutional regulation v4.2 including Best-of-2 CIA logic and relative attendance weighting.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-12">
                                    <div className="text-center">
                                        <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-1">System Version</p>
                                        <p className="text-xs text-indigo-300 font-black">v4.0.2 Stable</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-1">Architecture</p>
                                        <p className="text-xs text-blue-300 font-black uppercase tracking-tighter">Distributed Ledger</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
