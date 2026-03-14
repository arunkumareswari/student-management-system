import React, { useEffect, useState } from 'react';
import { Users, GraduationCap, UserCheck } from 'lucide-react';
import { studentService } from '@/services/studentService';

interface DashboardStats {
    total_students: number;
    active_students: number;
    graduated_students: number;
    discontinued_students: number;
    hostel_students: number;
    day_scholars: number;
    programme_distribution: {
        MCA: number;
        'MSc Data Science': number;
        'MSc Computer Science': number;
    };
    year_distribution: {
        '1st Year': number;
        '2nd Year': number;
    };
}

const StatCard: React.FC<{
    title: string;
    value: number;
    icon: React.ReactNode;
    color: string;
}> = ({ title, value, icon, color }) => (
    <div className="card">
        <div className="flex items-center justify-between">
            <div>
                <p className="text-sm text-gray-600 mb-1">{title}</p>
                <p className="text-3xl font-bold text-gray-800">{value}</p>
            </div>
            <div className={`w-14 h-14 rounded-full flex items-center justify-center ${color}`}>
                {icon}
            </div>
        </div>
    </div>
);

export const Dashboard: React.FC = () => {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);

    // Calculate current academic batches
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const academicYearStart = currentMonth >= 6 ? currentYear : currentYear - 1;

    const firstYearBatch = `${academicYearStart}-${academicYearStart + 2}`;
    const secondYearBatch = `${academicYearStart - 1}-${academicYearStart + 1}`;
    const currentBatches = `${firstYearBatch},${secondYearBatch}`;

    const [selectedBatch, setSelectedBatch] = useState<string>(currentBatches);

    useEffect(() => {
        fetchStats();
    }, [selectedBatch]);

    const fetchStats = async () => {
        setLoading(true);
        try {
            let batchParam: string | undefined;
            if (selectedBatch === 'all') {
                batchParam = undefined; // Fetch all batches
            } else if (selectedBatch === currentBatches) {
                // If currentBatches is selected, pass both batches as a comma-separated string
                batchParam = currentBatches;
            } else {
                batchParam = selectedBatch; // Specific batch
            }
            const data = await studentService.getStats(batchParam);
            setStats(data);
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading && !stats) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 relative">
            {/* Page Header */}
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
                    <p className="text-gray-600 mt-1">
                        {selectedBatch === currentBatches
                            ? "Current Batches Overview"
                            : selectedBatch === 'all'
                                ? "All Batches Overview"
                                : `Statistics Overview for Batch ${selectedBatch}`}
                    </p>
                </div>

                <div className="flex items-center gap-3 bg-white p-2 rounded-xl border border-gray-100 shadow-sm">
                    <span className="text-sm font-semibold text-gray-400 ml-2">Academic Year:</span>
                    <select
                        value={selectedBatch}
                        onChange={(e) => setSelectedBatch(e.target.value)}
                        className="min-w-[240px] px-3 py-1.5 border-0 bg-transparent text-gray-800 text-sm font-bold focus:ring-0 cursor-pointer"
                    >
                        <option value={currentBatches}>Current Batches</option>
                        <option value={firstYearBatch}>1st Year ({firstYearBatch})</option>
                        <option value={secondYearBatch}>2nd Year ({secondYearBatch})</option>
                        <option value="all">All Batches</option>
                        <optgroup label="Past Batches">
                            <option value="2023-2025">Batch 2023-2025</option>
                            <option value="2022-2024">Batch 2022-2024</option>
                        </optgroup>
                    </select>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Students"
                    value={stats?.total_students || 0}
                    icon={<Users className="w-6 h-6 text-primary-600" />}
                    color="bg-primary-100"
                />
                <StatCard
                    title="Active"
                    value={stats?.active_students || 0}
                    icon={<UserCheck className="w-6 h-6 text-green-600" />}
                    color="bg-green-100"
                />
                <StatCard
                    title="Graduated"
                    value={stats?.graduated_students || 0}
                    icon={<GraduationCap className="w-6 h-6 text-blue-600" />}
                    color="bg-blue-100"
                />
                <StatCard
                    title="Discontinued"
                    value={stats?.discontinued_students || 0}
                    icon={<Users className="w-6 h-6 text-red-600" />}
                    color="bg-red-100"
                />
            </div>

            {/* Programme & Year Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Programme Distribution */}
                <div className="card">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                        Programme Distribution
                    </h3>
                    <div className="space-y-4">
                        {stats?.programme_distribution && Object.entries(stats.programme_distribution).map(([programme, count]) => (
                            <div key={programme}>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm font-medium text-gray-700">{programme}</span>
                                    <span className="text-sm font-bold text-gray-800">{count}</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-primary-600 h-2 rounded-full transition-all duration-500"
                                        style={{
                                            width: `${(stats?.total_students || 0) > 0 ? (count / stats!.total_students) * 100 : 0}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Year Distribution */}
                <div className="card">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                        Year Distribution
                    </h3>
                    <div className="space-y-4">
                        {stats && stats.active_students > 0 ? (
                            Object.entries(stats.year_distribution).map(([year, count]) => (
                                <div key={year}>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-sm font-medium text-gray-700">{year}</span>
                                        <span className="text-sm font-bold text-gray-800">{count}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className="bg-green-600 h-2 rounded-full transition-all duration-500"
                                            style={{
                                            width: `${(stats?.active_students || 0) > 0 ? (count / stats!.active_students) * 100 : 0}%`,
                                        }}
                                        />
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center py-6 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                                <GraduationCap className="w-8 h-8 text-gray-300 mb-2" />
                                <p className="text-sm font-medium text-gray-500">Batch Completed</p>
                                <p className="text-xs text-gray-400">No active students in this selection</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Hostel vs Day Scholar */}
            <div className="card">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                    Hostel vs Day Scholar
                </h3>
                <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-6 bg-blue-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-2">Hostel Students</p>
                        <div className="flex items-center justify-center gap-2">
                            <span className="text-4xl font-bold text-blue-600">
                                {stats?.hostel_students || 0}
                            </span>
                            <span className="text-sm font-medium text-blue-400 mt-2">
                                ({ (stats?.total_students || 0) > 0
                                    ? ((stats!.hostel_students / stats!.total_students) * 100).toFixed(1)
                                    : '0.0'}%)
                            </span>
                        </div>
                    </div>
                    <div className="text-center p-6 bg-green-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-2">Day Scholars</p>
                        <div className="flex items-center justify-center gap-2">
                            <span className="text-4xl font-bold text-green-600">
                                {stats?.day_scholars || 0}
                            </span>
                            <span className="text-sm font-medium text-green-400 mt-2">
                                ({ (stats?.total_students || 0) > 0
                                    ? ((stats!.day_scholars / stats!.total_students) * 100).toFixed(1)
                                    : '0.0'}%)
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
