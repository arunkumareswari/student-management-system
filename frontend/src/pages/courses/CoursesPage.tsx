import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, BookOpen, X, Save } from 'lucide-react';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { courseService } from '@/services/courseService';
import { Course } from '@/types/course.types';
import { PROGRAMMES, SEMESTERS } from '@/utils/constants';
import toast from 'react-hot-toast';

const courseSchema = z.object({
    course_code: z.string().min(3, 'Course code required'),
    course_name: z.string().min(3, 'Course name required'),
    programme: z.string().min(1, 'Select programme'),
    semester: z.string().min(1, 'Select semester'),
    batch: z.string().optional(),
    credits: z.number().min(1, 'Credits required').max(20),
    course_type: z.enum(['Theory', 'Lab', 'Project', 'Elective']),
    max_internal_marks: z.number().default(25),
    max_external_marks: z.number().default(75),
    total_marks: z.number().default(100),
});

type CourseFormData = z.infer<typeof courseSchema>;

const COURSE_TYPES = ['Theory', 'Lab', 'Project', 'Elective'];

export const CoursesPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const batchFromUrl = searchParams.get('batch');
    const programmeFromUrl = searchParams.get('programme');

    const [courses, setCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<CourseFormData>({
        resolver: zodResolver(courseSchema),
        defaultValues: {
            max_internal_marks: 25,
            max_external_marks: 75,
            total_marks: 100,
        },
    });

    useEffect(() => {
        fetchCourses();
    }, [programmeFromUrl, batchFromUrl]);

    const fetchCourses = async () => {
        setIsLoading(true);
        try {
            const data = await courseService.getCourses(
                programmeFromUrl || undefined,
                undefined
            );
            // Filter by batch if provided
            const filteredData = batchFromUrl
                ? data.filter((course: Course) => course.batch === batchFromUrl)
                : data;
            setCourses(filteredData);
        } catch (error) {
            console.error('Failed to fetch courses:', error);
            toast.error('Failed to load courses');
        } finally {
            setIsLoading(false);
        }
    };

    const handleBackToCourses = () => {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;
        const academicYearStart = currentMonth >= 6 ? currentYear : currentYear - 1;
        const activeBatches = [
            `${academicYearStart}-${academicYearStart + 2}`,
            `${academicYearStart - 1}-${academicYearStart + 1}`
        ];

        const isCurrent = batchFromUrl && activeBatches.includes(batchFromUrl);
        navigate(`/courses?view=${isCurrent ? 'current' : 'completed'}`);
    };

    const openAddModal = () => {
        setEditingCourse(null);
        reset({
            course_code: '',
            course_name: '',
            programme: programmeFromUrl || '',
            semester: '',
            batch: batchFromUrl || '',
            credits: 4,
            course_type: 'Theory',
            max_internal_marks: 25,
            max_external_marks: 75,
            total_marks: 100,
        });
        setShowModal(true);
    };

    const openEditModal = (course: Course) => {
        setEditingCourse(course);
        setValue('course_code', course.course_code);
        setValue('course_name', course.course_name);
        setValue('programme', course.programme);
        setValue('semester', course.semester || '');
        setValue('batch', course.batch || '');
        setValue('credits', course.credits);
        setValue('course_type', course.course_type);
        setValue('max_internal_marks', course.max_internal_marks);
        setValue('max_external_marks', course.max_external_marks);
        setValue('total_marks', course.total_marks);
        setShowModal(true);
    };

    const onSubmit = async (data: CourseFormData) => {
        try {
            if (editingCourse) {
                await courseService.updateCourse(editingCourse.id, data);
                toast.success('Course updated successfully!');
            } else {
                await courseService.createCourse(data as any);
                toast.success('Course created successfully!');
            }
            setShowModal(false);
            fetchCourses();
        } catch (error: any) {
            const message = error.response?.data?.detail || 'Operation failed';
            toast.error(message);
        }
    };

    const handleDelete = async (course: Course) => {
        if (!confirm(`Delete course ${course.course_code}?`)) return;
        try {
            await courseService.deleteCourse(course.id);
            toast.success('Course deleted!');
            fetchCourses();
        } catch (error) {
            toast.error('Failed to delete course');
        }
    };

    const groupedCourses = courses.reduce((acc, course) => {
        const key = `${course.programme} - Semester ${course.semester}`;
        if (!acc[key]) acc[key] = [];
        acc[key].push(course);
        return acc;
    }, {} as Record<string, Course[]>);

    const totalCourses = courses.length;

    return (
        <div className="space-y-6">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
                <button
                    onClick={handleBackToCourses}
                    className="hover:text-primary-600 transition-colors"
                >
                    Courses
                </button>
                <span>/</span>
                <span>{programmeFromUrl || 'All'}</span>
                {batchFromUrl && (
                    <>
                        <span>/</span>
                        <span>Batch {batchFromUrl}</span>
                    </>
                )}
            </div>

            {/* Page Title and Add Button */}
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-800">Course Directory</h1>
                <Button
                    onClick={openAddModal}
                    icon={<Plus className="w-5 h-5" />}
                    size="md"
                >
                    Add Course
                </Button>
            </div>

            {/* Courses List */}
            {isLoading ? (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                    <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-500 font-medium">Loading courses...</p>
                </div>
            ) : courses.length === 0 ? (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
                    <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No courses found</h3>
                    <p className="text-gray-500">Add courses to get started</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {Object.entries(groupedCourses).map(([group, groupCourses]) => (
                        <div key={group} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                            {/* Section Header with Left Border */}
                            <div className="bg-slate-50 border-l-4 border-primary-600 px-6 py-4">
                                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                    <BookOpen className="w-5 h-5 text-primary-600" />
                                    {group}
                                </h3>
                            </div>

                            {/* Course Table */}
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-100">
                                            <th className="text-left py-3 px-6 font-semibold text-gray-600 text-xs uppercase tracking-wider">Course Details</th>
                                            <th className="text-center py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider">Type</th>
                                            <th className="text-center py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider w-20">Credits</th>
                                            <th className="text-center py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider">Marks (Int/Ext)</th>
                                            <th className="text-right py-3 px-6 font-semibold text-gray-600 text-xs uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {groupCourses.map((course) => (
                                            <tr key={course.id} className="hover:bg-gray-50/50 transition-colors group">
                                                <td className="py-3 px-6">
                                                    <div className="flex flex-col">
                                                        <span className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                                                            {course.course_name}
                                                        </span>
                                                        <span className="text-xs text-gray-500 font-mono tracking-wider">
                                                            {course.course_code}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4 text-center">
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${course.course_type === 'Theory' ? 'bg-blue-50 text-blue-700' :
                                                        course.course_type === 'Lab' ? 'bg-purple-50 text-purple-700' :
                                                            course.course_type === 'Elective' ? 'bg-amber-50 text-amber-700' :
                                                                'bg-green-50 text-green-700'
                                                        }`}>
                                                        {course.course_type}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-center">
                                                    <span className="font-bold text-gray-700">
                                                        {course.credits}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-center">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <span className="text-sm font-medium text-gray-700">{course.max_internal_marks}</span>
                                                        <span className="text-gray-300">/</span>
                                                        <span className="text-sm font-medium text-gray-700">{course.max_external_marks}</span>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-6">
                                                    <div className="flex justify-end gap-1">
                                                        <button
                                                            onClick={() => openEditModal(course)}
                                                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-all"
                                                            title="Edit Course"
                                                        >
                                                            <Pencil className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(course)}
                                                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-all"
                                                            title="Delete Course"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
                        <div className="flex items-center justify-between p-4 border-b">
                            <h3 className="text-lg font-semibold text-gray-800">
                                {editingCourse ? 'Edit Course' : 'Add New Course'}
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit(onSubmit)} className="p-4 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <Input
                                    {...register('course_code')}
                                    label="Course Code *"
                                    placeholder="MCA101"
                                    error={errors.course_code?.message}
                                />
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Credits *</label>
                                    <input
                                        {...register('credits', { valueAsNumber: true })}
                                        type="number"
                                        min="1"
                                        max="20"
                                        className="input-field"
                                    />
                                    {errors.credits && <p className="text-sm text-red-600 mt-1">{errors.credits.message}</p>}
                                </div>
                            </div>

                            <Input
                                {...register('course_name')}
                                label="Course Name *"
                                placeholder="Data Structures"
                                error={errors.course_name?.message}
                            />

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Programme *</label>
                                    <select {...register('programme')} className="input-field">
                                        <option value="">Select</option>
                                        {PROGRAMMES.map((prog) => (
                                            <option key={prog} value={prog}>{prog}</option>
                                        ))}
                                    </select>
                                    {errors.programme && <p className="text-sm text-red-600 mt-1">{errors.programme.message}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Semester *</label>
                                    <select {...register('semester')} className="input-field">
                                        <option value="">Select</option>
                                        {SEMESTERS.map((sem) => (
                                            <option key={sem} value={sem}>Semester {sem}</option>
                                        ))}
                                    </select>
                                    {errors.semester && <p className="text-sm text-red-600 mt-1">{errors.semester.message}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Course Type *</label>
                                <select {...register('course_type')} className="input-field">
                                    {COURSE_TYPES.map((type) => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Internal</label>
                                    <input
                                        {...register('max_internal_marks', { valueAsNumber: true })}
                                        type="number"
                                        className="input-field"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">External</label>
                                    <input
                                        {...register('max_external_marks', { valueAsNumber: true })}
                                        type="number"
                                        className="input-field"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Total</label>
                                    <input
                                        {...register('total_marks', { valueAsNumber: true })}
                                        type="number"
                                        className="input-field"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-6 mt-4 border-t">
                                <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" isLoading={isSubmitting} icon={<Save className="w-4 h-4" />}>
                                    {editingCourse ? 'Update' : 'Create'} Course
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CoursesPage;
