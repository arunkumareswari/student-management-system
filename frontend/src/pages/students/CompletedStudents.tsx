import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, GraduationCap, ArrowRight, Monitor, BarChart3, Cpu, ArrowLeft } from 'lucide-react';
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

export const CompletedStudents: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [completedBatches, setCompletedBatches] = useState<BatchStats[]>([]);
    const [totalPassedOut, setTotalPassedOut] = useState(0);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await studentService.getStudents({ limit: 1000 });
            const students = data.students;

            const now = new Date();
            const currentYear = now.getFullYear();
            const currentMonth = now.getMonth() + 1;
            const academicYearStart = currentMonth >= 6 ? currentYear : currentYear - 1;

            const firstYearBatchCode = `${academicYearStart}-${academicYearStart + 2}`;
            const secondYearBatchCode = `${academicYearStart - 1}-${academicYearStart + 1}`;

            const uniqueBatches = [...new Set(students.map((s: any) => s.batch))]
                .sort()
                .reverse()
                .filter(b => b !== firstYearBatchCode && b !== secondYearBatchCode);

            const allBatchStats: BatchStats[] = uniqueBatches.map(batchCode => {
                const batchStudents = students.filter((s: any) => s.batch === batchCode);
                return {
                    batch: batchCode as string,
                    year: 'Completed',
                    total: batchStudents.length,
                    mca: batchStudents.filter((s: any) => s.programme === 'MCA').length,
                    msds: batchStudents.filter((s: any) => s.programme === 'MSc Data Science').length,
                    mscs: batchStudents.filter((s: any) => s.programme === 'MSc Computer Science').length,
                };
            });

            setCompletedBatches(allBatchStats);
            setTotalPassedOut(allBatchStats.reduce((acc, b) => acc + b.total, 0));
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

    const renderBatchSection = (batchData: BatchStats) => (
        <div key={batchData.batch} className="card">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200">
                <div>
                    <h3 className="text-lg font-bold text-gray-800">Batch {batchData.batch}</h3>
                    <p className="text-sm text-gray-600 mt-1">Completed Academic Cycle</p>
                </div>
                <div className="text-right">
                    <p className="text-3xl font-bold text-orange-600">{batchData.total}</p>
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
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-green-600">{batchData.mscs}</span>
                        <ArrowRight className="w-5 h-5 text-green-600" />
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/students')}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                        <GraduationCap className="w-7 h-7 text-orange-600" />
                        Completed Students (Passed Out)
                    </h1>
                    <p className="text-gray-600 mt-1">
                        Historical data of students who have completed their academic cycle
                    </p>
                </div>
            </div>

            {/* Total Count Card */}
            <div className="card bg-orange-50/50 border-orange-100 shadow-none">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-orange-800 uppercase tracking-wider">Total Passed Out Students</p>
                        <p className="text-4xl font-extrabold text-orange-600 mt-1">{totalPassedOut}</p>
                    </div>
                    <GraduationCap className="w-12 h-12 text-orange-200" />
                </div>
            </div>

            {/* Batch Sections */}
            {completedBatches.length > 0 ? (
                <div className="space-y-8">
                    {completedBatches.map(batch => renderBatchSection(batch))}
                </div>
            ) : (
                <div className="card text-center py-16">
                    <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No completed batches found</h3>
                    <p className="text-gray-500">Archive your students to see them here.</p>
                </div>
            )}
        </div>
    );
};

export default CompletedStudents;
