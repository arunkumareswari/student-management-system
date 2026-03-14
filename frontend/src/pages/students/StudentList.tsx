import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
    Plus,
    Search,
    Users,
    ChevronLeft,
    ChevronRight,
    Eye,
    Edit,
    Trash2,
} from 'lucide-react';
import { studentService } from '@/services/studentService';
import { Student, StudentFilters } from '@/types/student.types';
import { Button } from '@/components/common/Button';
import toast from 'react-hot-toast';

export const StudentList: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const batchFromUrl = searchParams.get('batch') || '';
    const programmeFromUrl = searchParams.get('programme') || '';

    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(false);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [limit] = useState(20);

    const [filters, setFilters] = useState<StudentFilters>({
        programme: programmeFromUrl,
        year: '',
        batch: batchFromUrl,
        status: '',
        hostel: '',
        search: '',
    });

    useEffect(() => {
        if (batchFromUrl || programmeFromUrl) {
            fetchStudents();
        }
    }, [batchFromUrl, programmeFromUrl, page, filters.search]);

    // Update filters when URL params change
    useEffect(() => {
        setFilters(prev => ({
            ...prev,
            batch: batchFromUrl,
            programme: programmeFromUrl,
        }));
    }, [batchFromUrl, programmeFromUrl]);

    const fetchStudents = async () => {
        setLoading(true);
        try {
            const data = await studentService.getStudents({
                ...filters,
                page,
                limit,
            });
            setStudents(data.students);
            setTotal(data.total);
        } catch (error) {
            toast.error('Failed to fetch students');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleBackToProgrammes = () => {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;
        const academicYearStart = currentMonth >= 6 ? currentYear : currentYear - 1;

        const firstYearBatchCode = `${academicYearStart}-${academicYearStart + 2}`;
        const secondYearBatchCode = `${academicYearStart - 1}-${academicYearStart + 1}`;

        const isCurrent = batchFromUrl === firstYearBatchCode || batchFromUrl === secondYearBatchCode;

        navigate(isCurrent ? '/students' : '/students/completed');
    };

    const handleSearch = (value: string) => {
        setFilters((prev) => ({ ...prev, search: value }));
        setPage(1);
    };

    const handleDelete = async (id: number, studentId: string) => {
        if (!window.confirm(`Are you sure you want to delete student ${studentId}?`)) {
            return;
        }

        try {
            await studentService.deleteStudent(id);
            toast.success('Student deleted successfully');
            fetchStudents();
        } catch (error) {
            toast.error('Failed to delete student');
        }
    };

    const totalPages = Math.ceil(total / limit);

    return (
        <div className="space-y-6">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
                <button
                    onClick={handleBackToProgrammes}
                    className="hover:text-primary-600 transition-colors"
                >
                    Students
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

            {/* Page Title with Badge */}
            <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-800">Student Directory</h1>
                <span className="px-4 py-1.5 bg-blue-50 text-blue-700 text-sm font-semibold rounded-full">
                    {total} Students
                </span>
            </div>

            {/* Search Bar and Filters */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1 w-full md:w-auto">
                    <div className="relative flex-1 md:flex-none" style={{ minWidth: '300px' }}>
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search students..."
                            value={filters.search}
                            onChange={(e) => handleSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                    </div>
                    <select
                        value={filters.status}
                        onChange={(e) => {
                            setFilters(prev => ({ ...prev, status: e.target.value }));
                            setPage(1);
                        }}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white text-gray-700 text-sm font-medium"
                    >
                        <option value="">All Statuses</option>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Graduated">Graduated</option>
                        <option value="Discontinued">Discontinued</option>
                    </select>
                </div>
                <Button
                    onClick={() => navigate('/students/register')}
                    icon={<Plus className="w-5 h-5" />}
                    size="md"
                    className="w-full md:w-auto"
                >
                    Add New Student
                </Button>
            </div>

            {/* Student Table */}
            <div className="card overflow-hidden">
                {loading ? (
                    <div className="text-center py-12">
                        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-500 font-medium">Loading students...</p>
                    </div>
                ) : students.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 m-4">
                        <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">No students found</h3>
                        <p className="text-gray-500 mt-1">
                            Get started by adding a new student to the system
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto pb-10">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-white border-b border-gray-200">
                                    <th className="text-left py-4 px-6 font-semibold text-gray-900 text-base">Name</th>
                                    <th className="text-left py-4 px-6 font-semibold text-gray-900 text-base">Student ID</th>
                                    <th className="text-center py-4 px-6 font-semibold text-gray-900 text-base">Year</th>
                                    <th className="text-center py-4 px-6 font-semibold text-gray-900 text-base">CGPA</th>
                                    <th className="text-center py-4 px-6 font-semibold text-gray-900 text-base">Status</th>
                                    <th className="text-center py-4 px-6 font-semibold text-gray-900 text-base">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {students.map((student) => (
                                    <tr key={student.id} className="hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0">
                                        <td className="py-9 px-6">
                                            <p className="font-semibold text-gray-900 text-base">{student.full_name}</p>
                                        </td>
                                        <td className="py-9 px-6">
                                            <span className="font-semibold text-gray-700 text-base">
                                                {student.student_id}
                                            </span>
                                        </td>
                                        <td className="py-9 px-6 text-center">
                                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-100">
                                                {student.year_of_study}
                                            </span>
                                        </td>
                                        <td className="py-9 px-6 text-center font-semibold text-gray-700">
                                            {typeof student.cgpa === 'number' ? (
                                                <span className={`px-2.5 py-1 rounded text-sm font-bold ${student.cgpa >= 8 ? 'bg-green-50 text-green-700' :
                                                    student.cgpa >= 6 ? 'bg-yellow-50 text-yellow-700' :
                                                        'bg-red-50 text-red-700'
                                                    }`}>
                                                    {student.cgpa.toFixed(2)}
                                                </span>
                                            ) : 'N/A'}
                                        </td>
                                        <td className="py-9 px-6 text-center">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${student.status === 'Active'
                                                ? 'bg-green-50 text-green-700 border border-green-200'
                                                : student.status === 'Graduated'
                                                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                                    : student.status === 'Discontinued'
                                                        ? 'bg-red-50 text-red-700 border border-red-200'
                                                        : 'bg-gray-50 text-gray-700 border border-gray-200'
                                                }`}>
                                                {student.status}
                                            </span>
                                        </td>
                                        <td className="py-9 px-6 text-center">
                                            <div className="flex justify-center gap-3">
                                                <button
                                                    onClick={() => navigate(`/students/${student.id}`)}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                                                    title="View Details"
                                                >
                                                    <Eye className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => navigate(`/students/${student.id}/edit`)}
                                                    className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors border border-transparent hover:border-orange-100"
                                                    title="Edit Student"
                                                >
                                                    <Edit className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(student.id, student.student_id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                                                    title="Delete Student"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                {totalPages > 1 && (
                    <div className="flex justify-between items-center mt-4 pt-6 border-t border-gray-200 px-6 pb-4">
                        <p className="text-sm text-gray-600">
                            Showing <span className="font-semibold text-gray-900">{(page - 1) * limit + 1}</span> to <span className="font-semibold text-gray-900">{Math.min(page * limit, total)}</span> of <span className="font-semibold text-gray-900">{total}</span> results
                        </p>
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="p-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-900 hover:border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                title="Previous Page"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>

                            <span className="text-sm font-medium text-gray-700 min-w-[5rem] text-center">
                                Page <span className="text-gray-900 font-semibold">{page}</span> of <span className="text-gray-900 font-semibold">{totalPages}</span>
                            </span>

                            <button
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="p-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-900 hover:border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                title="Next Page"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentList;
