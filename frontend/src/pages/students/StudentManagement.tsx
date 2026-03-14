import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, GraduationCap, ArrowRight, Monitor, BarChart3, Cpu } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { studentService } from '@/services/studentService';
import toast from 'react-hot-toast';

interface BatchStats {
    batch: string;
    year: string;
    total: number;
    mca: number;
    msds: number;
    mscs: number;
}

export const StudentManagement: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [firstYearBatch, setFirstYearBatch] = useState<BatchStats | null>(null);
    const [secondYearBatch, setSecondYearBatch] = useState<BatchStats | null>(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch students
            const data = await studentService.getStudents({ limit: 1000 });
            const students = data.students;

            // Calculate batch years for active batches
            const now = new Date();
            const currentYear = now.getFullYear();
            const currentMonth = now.getMonth() + 1;

            const academicYearStart = currentMonth >= 6 ? currentYear : currentYear - 1;

            const firstYearBatchCode = `${academicYearStart}-${academicYearStart + 2}`;
            const secondYearBatchCode = `${academicYearStart - 1}-${academicYearStart + 1}`;

            // Statistics for active batches
            const calculateBatchStats = (batchCode: string, yearLabel: string): BatchStats => {
                const batchStudents = students.filter((s: any) => s.batch === batchCode);
                return {
                    batch: batchCode,
                    year: yearLabel,
                    total: batchStudents.length,
                    mca: batchStudents.filter((s: any) => s.programme === 'MCA').length,
                    msds: batchStudents.filter((s: any) => s.programme === 'MSc Data Science').length,
                    mscs: batchStudents.filter((s: any) => s.programme === 'MSc Computer Science').length,
                };
            };

            setFirstYearBatch(calculateBatchStats(firstYearBatchCode, '1st Year'));
            setSecondYearBatch(calculateBatchStats(secondYearBatchCode, '2nd Year'));

        } catch (error) {
            toast.error('Failed to fetch data');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleBatchClick = (batch: string, programme: string) => {
        navigate(`/students/list?batch=${batch}&programme=${programme}`);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    const renderBatchSection = (batchData: BatchStats, title: string, icon: React.ReactNode) => (
        <div key={batchData.batch}>
            <div className="flex items-center gap-2 mb-4">
                {icon}
                <h2 className="text-xl font-bold text-gray-800">{title}</h2>
            </div>

            <div className="card">
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200">
                    <div>
                        <h3 className="text-lg font-bold text-gray-800">{batchData.year}</h3>
                        <p className="text-sm text-gray-600 mt-1">Current Batch - Academic Year {batchData.batch}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-3xl font-bold text-primary-600">{batchData.total}</p>
                        <p className="text-xs text-gray-500">Students</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* MCA */}
                    <div
                        onClick={() => batchData.mca > 0 && handleBatchClick(batchData.batch, 'MCA')}
                        className={`flex items-center justify-between p-4 bg-blue-50 rounded-lg transition-colors ${batchData.mca > 0
                            ? 'hover:bg-blue-100 cursor-pointer border border-blue-200'
                            : 'opacity-50 cursor-not-allowed border border-gray-300'
                            }`}
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                <Monitor className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                                <p className="font-semibold text-gray-800">MCA</p>
                                <p className="text-xs text-gray-600">Computer Applications</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-blue-600">{batchData.mca}</span>
                            <ArrowRight className="w-5 h-5 text-blue-600" />
                        </div>
                    </div>

                    {/* MSc Data Science */}
                    <div
                        onClick={() => batchData.msds > 0 && handleBatchClick(batchData.batch, 'MSc Data Science')}
                        className={`flex items-center justify-between p-4 bg-purple-50 rounded-lg transition-colors ${batchData.msds > 0
                            ? 'hover:bg-purple-100 cursor-pointer border border-purple-200'
                            : 'opacity-50 cursor-not-allowed border border-gray-300'
                            }`}
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                                <BarChart3 className="w-6 h-6 text-purple-600" />
                            </div>
                            <div>
                                <p className="font-semibold text-gray-800">MSc Data Science</p>
                                <p className="text-xs text-gray-600">Master of Science</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-purple-600">{batchData.msds}</span>
                            <ArrowRight className="w-5 h-5 text-purple-600" />
                        </div>
                    </div>

                    {/* MSc Computer Science */}
                    <div
                        onClick={() => batchData.mscs > 0 && handleBatchClick(batchData.batch, 'MSc Computer Science')}
                        className={`flex items-center justify-between p-4 bg-green-50 rounded-lg transition-colors ${batchData.mscs > 0
                            ? 'hover:bg-green-100 cursor-pointer border border-green-200'
                            : 'opacity-50 cursor-not-allowed border border-gray-300'
                            }`}
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                                <Cpu className="w-6 h-6 text-green-600" />
                            </div>
                            <div>
                                <p className="font-semibold text-gray-800">MSc Computer Science</p>
                                <p className="text-xs text-gray-600">Master of Science</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-green-600">{batchData.mscs}</span>
                            <ArrowRight className="w-5 h-5 text-green-600" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-10">
            {/* Header */}
            <div className="flex justify-between items-start gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Periyar University</h1>
                    <p className="text-gray-600 mt-1">
                        Department of Computer Science
                    </p>
                </div>
                <div className="flex gap-3">
                    <Button
                        onClick={() => navigate('/students/completed')}
                        variant="secondary"
                        icon={<GraduationCap className="w-4 h-4" />}
                        size="sm"
                    >
                        View Completed Batches
                    </Button>
                    <Button
                        onClick={() => navigate('/students/register')}
                        icon={<Plus className="w-4 h-4" />}
                        size="sm"
                    >
                        Add New Student
                    </Button>
                </div>
            </div>

            {/* 2nd Year Batch */}
            {secondYearBatch && renderBatchSection(secondYearBatch, "2nd Year Batch", <Users className="w-5 h-5 text-primary-600" />)}

            {/* 1st Year Batch */}
            {firstYearBatch && renderBatchSection(firstYearBatch, "1st Year Batch", <Users className="w-5 h-5 text-primary-600" />)}

        </div>
    );
};

export default StudentManagement;
