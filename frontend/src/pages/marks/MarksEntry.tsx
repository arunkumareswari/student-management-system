import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BookOpen, Calculator, Save, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { studentService } from '@/services/studentService';
import { courseService } from '@/services/courseService';
import { marksService } from '@/services/marksService';
import { Student } from '@/types/student.types';
import { Course, Marks } from '@/types/course.types';
import { SEMESTERS } from '@/utils/constants';
import toast from 'react-hot-toast';

const marksSchema = z.object({
    student_id: z.number().min(1, 'Select a student'),
    course_id: z.number().min(1, 'Select a course'),
    semester_number: z.string().min(1, 'Select semester'),
    internal_1: z.number()
        .min(0, 'Cannot be negative')
        .max(25, 'Max 25 marks'),
    internal_2: z.number()
        .min(0, 'Cannot be negative')
        .max(25, 'Max 25 marks'),
    internal_3: z.number()
        .min(0, 'Cannot be negative')
        .max(75, 'Max 75 marks'),
    assignment: z.number()
        .min(0, 'Cannot be negative')
        .max(5, 'Max 5 marks'),
    seminar: z.number()
        .min(0, 'Cannot be negative')
        .max(5, 'Max 5 marks'),
    attendance: z.number()
        .min(0, 'Cannot be negative')
        .max(5, 'Max 5 marks'),
    external_marks: z.number()
        .min(0, 'Cannot be negative')
        .max(75, 'Max 75 marks'),
    exam_month: z.string().min(3, 'Enter exam month'),
    external_obe_data: z.array(
        z.object({
            question_number: z.string().min(1, 'Required'),
            k_level: z.string().min(1, 'Required'),
            max_mark: z.number().min(0, 'Min 0'),
            obtained_mark: z.number().min(0, 'Min 0'),
        })
    ).optional(),
});

type MarksFormData = z.infer<typeof marksSchema>;

export const MarksEntry: React.FC = () => {
    const [students, setStudents] = useState<Student[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [calculatedGrade, setCalculatedGrade] = useState<{
        total: number;
        grade: string;
        status: string;
    } | null>(null);
    const [showObeEntry, setShowObeEntry] = useState(false);
    const [existingRecord, setExistingRecord] = useState<Marks | null>(null);
    const [isLoadingExisting, setIsLoadingExisting] = useState(false);
    const [entryMode, setEntryMode] = useState<'all' | 'internal_1' | 'internal_2' | 'internal_3' | 'external'>('all');
    const [filterProgramme, setFilterProgramme] = useState<string>('');
    const [filterYear, setFilterYear] = useState<string>('');

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
        reset,
        control,
    } = useForm<MarksFormData>({
        resolver: zodResolver(marksSchema),
        defaultValues: {
            exam_month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }),
            internal_1: '' as any,
            internal_2: '' as any,
            internal_3: '' as any,
            assignment: '' as any,
            seminar: '' as any,
            attendance: '' as any,
            external_marks: '' as any,
            external_obe_data: [],
        },
    });

    const { fields: obeFields, append: appendObe, remove: removeObe } = useFieldArray({
        control,
        name: 'external_obe_data',
    });

    const internal_1 = watch('internal_1');
    const internal_2 = watch('internal_2');
    const internal_3 = watch('internal_3');
    const assignment = watch('assignment');
    const seminar = watch('seminar');
    const attendance = watch('attendance');
    const external_marks = watch('external_marks');
    const semesterNumber = watch('semester_number');
    const obeData = watch('external_obe_data');
    const studentId = watch('student_id');
    const courseId = watch('course_id');

    // Auto-sum OBE marks into external_marks if OBE entry is active
    useEffect(() => {
        if (showObeEntry && obeData && obeData.length > 0) {
            const sum = obeData.reduce((acc, curr) => acc + (Number(curr.obtained_mark) || 0), 0);
            setValue('external_marks', sum);
        }
    }, [obeData, showObeEntry, setValue]);

    useEffect(() => {
        fetchStudents(filterProgramme, filterYear);
        // Reset student selection when filters change to avoid mismatch
        setSelectedStudent(null);
        setValue('student_id', 0);
        setValue('semester_number', '');
        setValue('course_id', 0);
    }, [filterProgramme, filterYear, setValue]);

    useEffect(() => {
        if (selectedStudent && semesterNumber) {
            fetchCourses(selectedStudent.programme, semesterNumber);
        }
    }, [selectedStudent, semesterNumber]);

    useEffect(() => {
        calculateGrade();
    }, [internal_1, internal_2, internal_3, assignment, seminar, attendance, external_marks]);

    // Fetch existing marks when student, semester, and course are selected
    useEffect(() => {
        if (studentId && semesterNumber && courseId) {
            checkExistingMarks(studentId, semesterNumber, courseId);
        } else {
            setExistingRecord(null);
        }
    }, [studentId, semesterNumber, courseId]);

    const checkExistingMarks = async (sId: number, sem: string, cId: number) => {
        setIsLoadingExisting(true);
        try {
            const data = await marksService.getStudentSemesterMarks(sId, sem);
            const existing = data.find(m => m.course_id === cId);
            
            if (existing) {
                setExistingRecord(existing);
                // Pre-fill form
                setValue('internal_1', Number(existing.internal_1));
                setValue('internal_2', Number(existing.internal_2));
                setValue('internal_3', Number(existing.internal_3));
                setValue('assignment', Number(existing.assignment || 0));
                setValue('seminar', Number(existing.seminar || 0));
                setValue('attendance', Number(existing.attendance || 0));
                setValue('external_marks', Number(existing.external_marks));
                setValue('exam_month', existing.exam_month);
                
                if (existing.external_obe_data && existing.external_obe_data.length > 0) {
                    setValue('external_obe_data', existing.external_obe_data);
                    setShowObeEntry(true);
                } else {
                    setValue('external_obe_data', []);
                    setShowObeEntry(false);
                }
            } else {
                setExistingRecord(null);
                // Reset marks fields for new entry
                setValue('internal_1', 0);
                setValue('internal_2', 0);
                setValue('internal_3', 0);
                setValue('assignment', 0);
                setValue('seminar', 0);
                setValue('attendance', 0);
                setValue('external_marks', 0);
                setValue('external_obe_data', []);
                setShowObeEntry(false);
            }
        } catch (error) {
            console.error('Error fetching existing marks:', error);
        } finally {
            setIsLoadingExisting(false);
        }
    };

    const fetchStudents = async (programme?: string, year?: string) => {
        try {
            const data = await studentService.getStudents({ 
                programme: programme || undefined, 
                year: year || undefined,
                limit: 100 
            });
            setStudents(data.students);
        } catch (error) {
            toast.error('Failed to fetch students');
        }
    };

    const fetchCourses = async (programme: string, semester: string) => {
        if (!programme || !semester) return;
        try {
            const data = await courseService.getCoursesByProgrammeSemester(programme, semester);
            setCourses(data);
        } catch (error) {
            console.log('No courses found for this programme/semester');
            setCourses([]);
        }
    };

    const handleStudentChange = (id: string) => {
        const student = students.find((s) => s.id === parseInt(id));
        setSelectedStudent(student || null);
        if (student) {
            setValue('student_id', student.id);
            setValue('semester_number', student.current_semester);
        }
    };

    const calculateGrade = () => {
        const i1 = Number(internal_1 || 0);
        const i2 = Number(internal_2 || 0);
        const i3 = Number(internal_3 || 0);
        const asgn = Number(assignment || 0);
        const sem = Number(seminar || 0);
        const att = Number(attendance || 0);
        
        // Best of 2 CIAs scaled to 5
        const ciaScore = Math.max(i1, i2) / 5;
        // Model Exam scaled to 5
        const modelScore = i3 / 15;
        
        const internal = ciaScore + modelScore + asgn + sem + att;
        const external = Number(external_marks || 0);
        const total = internal + external;

        let grade = '';
        let status = '';

        if (total >= 90) grade = 'O';
        else if (total >= 80) grade = 'A+';
        else if (total >= 70) grade = 'A';
        else if (total >= 60) grade = 'B+';
        else if (total >= 55) grade = 'B';
        else if (total >= 50) grade = 'C';
        else grade = 'U';

        // For PG, external >= 37.5 and total >= 50
        if (external >= 37.5 && total >= 50) {
            status = 'Pass';
        } else {
            status = 'Arrear';
        }

        setCalculatedGrade({ total, grade, status });
    };

    const onSubmit = async (data: MarksFormData) => {
        setIsSubmitting(true);
        try {
            if (existingRecord) {
                await marksService.updateMarks(existingRecord.id, data);
                toast.success('Marks updated successfully!');
            } else {
                await marksService.createMarks(data);
                toast.success('Marks entered successfully!');
            }
            
            // Refetch current state to stay in sync
            if (studentId && semesterNumber && courseId) {
                checkExistingMarks(studentId, semesterNumber, courseId);
            }
        } catch (error: any) {
            const message = error.response?.data?.detail || 'Failed to save marks';
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-10">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Marks Entry</h1>
                <p className="text-gray-600 mt-1">
                    {existingRecord 
                        ? `Updating existing marks for ${selectedStudent?.full_name}` 
                        : 'Enter student marks with automatic grade calculation'}
                </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Student Selection */}
                <div className="card">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <BookOpen className="w-5 h-5" />
                        Student & Course Selection
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 pb-6 border-b border-gray-100">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Filter by Programme
                            </label>
                            <select
                                className="input-field bg-gray-50 border-gray-200"
                                value={filterProgramme}
                                onChange={(e) => setFilterProgramme(e.target.value)}
                            >
                                <option value="">All Programmes</option>
                                <option value="MCA">MCA</option>
                                <option value="MSc Data Science">MSc Data Science</option>
                                <option value="MSc Computer Science">MSc Computer Science</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Filter by Year
                            </label>
                            <select
                                className="input-field bg-gray-50 border-gray-200"
                                value={filterYear}
                                onChange={(e) => setFilterYear(e.target.value)}
                            >
                                <option value="">All Years</option>
                                <option value="1st Year">1st Year</option>
                                <option value="2nd Year">2nd Year</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Student */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Select Student *
                            </label>
                            <select
                                onChange={(e) => handleStudentChange(e.target.value)}
                                className="input-field"
                                value={studentId || ''}
                            >
                                <option value="">Choose student...</option>
                                {students.map((student) => (
                                    <option key={student.id} value={student.id}>
                                        {student.student_id} - {student.full_name}
                                    </option>
                                ))}
                            </select>
                            {errors.student_id && (
                                <p className="mt-1 text-sm text-red-600">{errors.student_id.message}</p>
                            )}
                        </div>

                        {/* Semester */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Semester *
                            </label>
                            <select
                                {...register('semester_number')}
                                className="input-field"
                                disabled={!selectedStudent}
                            >
                                <option value="">Select semester</option>
                                {SEMESTERS.map((sem) => (
                                    <option key={sem} value={sem}>
                                        Semester {sem}
                                    </option>
                                ))}
                            </select>
                            {errors.semester_number && (
                                <p className="mt-1 text-sm text-red-600">
                                    {errors.semester_number.message}
                                </p>
                            )}
                        </div>

                        {/* Course */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Select Course *
                            </label>
                            <select
                                {...register('course_id', { valueAsNumber: true })}
                                className="input-field"
                                disabled={!selectedStudent || courses.length === 0}
                            >
                                <option value="">Choose course...</option>
                                {courses.map((course) => (
                                    <option key={course.id} value={course.id}>
                                        {course.course_code} - {course.course_name} ({course.credits} credits)
                                    </option>
                                ))}
                            </select>
                            {errors.course_id && (
                                <p className="mt-1 text-sm text-red-600">{errors.course_id.message}</p>
                            )}
                            {selectedStudent && courses.length === 0 && (
                                <p className="mt-1 text-sm text-yellow-600">No courses found for this semester</p>
                            )}
                        </div>
                    </div>

                    {/* Student Info Display */}
                    {selectedStudent && (
                        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div>
                                    <p className="text-gray-600">Programme</p>
                                    <p className="font-semibold text-gray-800">{selectedStudent.programme}</p>
                                </div>
                                <div>
                                    <p className="text-gray-600">Year</p>
                                    <p className="font-semibold text-gray-800">{selectedStudent.year_of_study}</p>
                                </div>
                                <div>
                                    <p className="text-gray-600">Current CGPA</p>
                                    <p className="font-semibold text-gray-800">
                                        {typeof selectedStudent.cgpa === 'number' ? selectedStudent.cgpa.toFixed(2) : 'N/A'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-gray-600">Status</p>
                                    <p className="font-semibold text-gray-800">{selectedStudent.status}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Marks Entry */}
                <div className="card">
                    <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
                        <Calculator className="w-5 h-5" />
                        Marks Entry 
                        {isLoadingExisting && <span className="ml-2 text-sm font-normal text-blue-500 animate-pulse">(Checking existing...)</span>}
                        {existingRecord && <span className="ml-2 text-xs font-normal text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-100">Editing Record #{existingRecord.id}</span>}
                    </h3>

                    {/* Entry Mode Selector */}
                    <div className="mb-8 p-1 bg-gray-100 rounded-lg inline-flex gap-1 w-fit">
                        {[
                            { id: 'all', label: 'All Fields' },
                            { id: 'internal_1', label: 'CIA 1' },
                            { id: 'internal_2', label: 'CIA 2' },
                            { id: 'internal_3', label: 'Model Exam' },
                            { id: 'external', label: 'Semester' },
                        ].map((mode) => (
                            <button
                                key={mode.id}
                                type="button"
                                onClick={() => setEntryMode(mode.id as any)}
                                className={`px-4 py-3 text-sm font-medium rounded-md transition-all whitespace-nowrap ${
                                    entryMode === mode.id
                                        ? 'bg-white text-blue-600 shadow-sm'
                                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                {mode.label}
                            </button>
                        ))}
                    </div>

                    <div className="space-y-8">
                        <div className={`grid grid-cols-1 md:grid-cols-${entryMode === 'all' ? '4' : '1'} gap-4`}>
                            {(entryMode === 'all' || entryMode === 'internal_1') && (
                                <Input
                                    {...register('internal_1', { valueAsNumber: true })}
                                    type="number"
                                    step="0.5"
                                    label="CIA 1 (Max 25) *"
                                    placeholder="0"
                                    error={errors.internal_1?.message}
                                />
                            )}
                            {(entryMode === 'all' || entryMode === 'internal_2') && (
                                <Input
                                    {...register('internal_2', { valueAsNumber: true })}
                                    type="number"
                                    step="0.5"
                                    label="CIA 2 (Max 25) *"
                                    placeholder="0"
                                    error={errors.internal_2?.message}
                                />
                            )}
                            {(entryMode === 'all' || entryMode === 'internal_3') && (
                                <Input
                                    {...register('internal_3', { valueAsNumber: true })}
                                    type="number"
                                    step="0.5"
                                    label="Model Exam (Max 75) *"
                                    placeholder="0"
                                    error={errors.internal_3?.message}
                                />
                            )}
                            {entryMode === 'all' && (
                                <>
                                    <Input
                                        {...register('assignment', { valueAsNumber: true })}
                                        type="number"
                                        step="0.5"
                                        label="Assignment (Max 5) *"
                                        placeholder="0"
                                        error={errors.assignment?.message}
                                    />
                                    <Input
                                        {...register('seminar', { valueAsNumber: true })}
                                        type="number"
                                        step="0.5"
                                        label="Seminar (Max 5) *"
                                        placeholder="0"
                                        error={errors.seminar?.message}
                                    />
                                    <Input
                                        {...register('attendance', { valueAsNumber: true })}
                                        type="number"
                                        step="0.5"
                                        label="Attendance (Max 5) *"
                                        placeholder="0"
                                        error={errors.attendance?.message}
                                    />
                                </>
                            )}
                            {(entryMode === 'all' || entryMode === 'external') && (
                                <Input
                                    {...register('external_marks', { valueAsNumber: true })}
                                    type="number"
                                    step="0.5"
                                    label="Semester Marks (Max 75) *"
                                    placeholder="0"
                                    error={errors.external_marks?.message}
                                />
                            )}
                        </div>

                        {/* Advanced OBE Section - only for Semester or All */}
                        {(entryMode === 'all' || entryMode === 'external') && (
                            <div className="border border-purple-100 rounded-xl overflow-hidden mb-6">
                            <div
                                className="bg-purple-50 p-4 flex items-center justify-between cursor-pointer"
                                onClick={() => setShowObeEntry(!showObeEntry)}
                            >
                                <div>
                                    <h4 className="font-semibold text-purple-900">Advanced OBE Entry (Semester Exam)</h4>
                                    <p className="text-xs text-purple-700 mt-0.5">Enter individual question marks to map to K-levels</p>
                                </div>
                                <button type="button" className="text-purple-600 p-1 hover:bg-purple-100 rounded">
                                    {showObeEntry ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                </button>
                            </div>

                            {showObeEntry && (
                                <div className="p-4 bg-white border-t border-purple-100">
                                    <div className="space-y-4 mb-4">
                                        {obeFields.map((field, index) => (
                                            <div key={field.id} className="grid grid-cols-12 gap-3 items-start p-3 bg-gray-50 rounded-lg border border-gray-100 relative">
                                                <div className="col-span-3">
                                                    <label className="block text-xs font-medium text-gray-700 mb-1">Q. Number</label>
                                                    <input
                                                        {...register(`external_obe_data.${index}.question_number`)}
                                                        className="w-full text-sm border-gray-300 rounded-md shadow-sm focus:border-purple-500 focus:ring-purple-500 p-2 border"
                                                        placeholder="e.g. Q1a"
                                                    />
                                                </div>
                                                <div className="col-span-3">
                                                    <label className="block text-xs font-medium text-gray-700 mb-1">K-Level</label>
                                                    <select
                                                        {...register(`external_obe_data.${index}.k_level`)}
                                                        className="w-full text-sm border-gray-300 rounded-md shadow-sm focus:border-purple-500 focus:ring-purple-500 p-2 border"
                                                    >
                                                        <option value="K1">K1 (Remember)</option>
                                                        <option value="K2">K2 (Understand)</option>
                                                        <option value="K3">K3 (Apply)</option>
                                                        <option value="K4">K4 (Analyze)</option>
                                                        <option value="K5">K5 (Evaluate)</option>
                                                        <option value="K6">K6 (Create)</option>
                                                    </select>
                                                </div>
                                                <div className="col-span-2">
                                                    <label className="block text-xs font-medium text-gray-700 mb-1">Max</label>
                                                    <input
                                                        type="number"
                                                        step="0.5"
                                                        {...register(`external_obe_data.${index}.max_mark`, { valueAsNumber: true })}
                                                        className="w-full text-sm border-gray-300 rounded-md shadow-sm focus:border-purple-500 focus:ring-purple-500 p-2 border"
                                                        placeholder="0"
                                                        onWheel={(e) => (e.target as HTMLInputElement).blur()}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') e.preventDefault();
                                                        }}
                                                    />
                                                </div>
                                                <div className="col-span-3">
                                                    <label className="block text-xs font-medium text-gray-700 mb-1">Score</label>
                                                    <input
                                                        type="number"
                                                        step="0.5"
                                                        {...register(`external_obe_data.${index}.obtained_mark`, { valueAsNumber: true })}
                                                        className="w-full text-sm border-gray-300 rounded-md shadow-sm focus:border-purple-500 focus:ring-purple-500 p-2 border font-bold text-purple-700 bg-purple-50"
                                                        placeholder="0"
                                                        onWheel={(e) => (e.target as HTMLInputElement).blur()}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') e.preventDefault();
                                                        }}
                                                    />
                                                </div>
                                                <div className="col-span-1 flex items-end justify-center h-full pt-6">
                                                    <button
                                                        type="button"
                                                        onClick={() => removeObe(index)}
                                                        className="text-red-400 hover:text-red-600 p-1"
                                                    >
                                                        <Trash2 className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => appendObe({ question_number: `Q${obeFields.length + 1}`, k_level: 'K1', max_mark: '' as any, obtained_mark: '' as any })}
                                        className="w-full border-dashed border-gray-300 text-gray-600 hover:bg-gray-50"
                                    >
                                        <Plus className="w-4 h-4 mr-2" /> Add Question Mark
                                    </Button>
                                    {obeData && obeData.length > 0 && (
                                        <div className="mt-4 text-right pr-4 text-sm">
                                            <span className="text-gray-500">Auto-summed External Marks: </span>
                                            <span className="font-bold text-lg text-purple-700">
                                                {obeData.reduce((acc, curr) => acc + (Number(curr.obtained_mark) || 0), 0)} / 75
                                            </span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                        <div className="grid grid-cols-1">
                            <Input
                                {...register('exam_month')}
                                label="Exam Month *"
                                placeholder="November 2024"
                                error={errors.exam_month?.message}
                            />
                        </div>

                        {/* Grade Calculation Display */}
                        {calculatedGrade && (
                            <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg">
                                <h4 className="font-semibold text-gray-800 mb-3">Automatic Grade Calculation</h4>
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-600">Total Marks</p>
                                        <p className="text-2xl font-bold text-gray-800">
                                            {calculatedGrade.total}
                                            <span className="text-base text-gray-500">/100</span>
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Grade</p>
                                        <p className={`text-2xl font-bold ${calculatedGrade.grade === 'O' ? 'text-green-600' : calculatedGrade.grade === 'U' ? 'text-red-600' : 'text-blue-600'}`}>
                                            {calculatedGrade.grade}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Status</p>
                                        <p className={`text-lg font-bold ${calculatedGrade.status === 'Pass' ? 'text-green-600' : 'text-red-600'}`}>
                                            {calculatedGrade.status}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Submit Buttons */}
                <div className="flex justify-end gap-3 mt-10">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={() => {
                            reset();
                            setSelectedStudent(null);
                            setExistingRecord(null);
                            setCalculatedGrade(null);
                        }}
                    >
                        Clear Form
                    </Button>
                    <Button
                        type="submit"
                        isLoading={isSubmitting}
                        disabled={!selectedStudent || isLoadingExisting}
                        icon={!isSubmitting && <Save className="w-4 h-4" />}
                    >
                        {existingRecord ? 'Update Marks' : 'Save Marks'}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default MarksEntry;
