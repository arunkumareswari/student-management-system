import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpen, GraduationCap, Monitor, BarChart3, Cpu, Archive, ArrowRight } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { courseService } from '@/services/courseService';
import { Course } from '@/types/course.types';
import toast from 'react-hot-toast';

interface BatchData {
    batch: string;
    programme: string;
    totalCourses: number;
    semesters: {
        [key: string]: Course[];
    };
}

const programmeIcons: { [key: string]: any } = {
    'MCA': Monitor,
    'MSc Data Science': BarChart3,
    'MSc Computer Science': Cpu,
};

const programmeColors: { [key: string]: string } = {
    'MCA': 'from-blue-500 to-blue-700',
    'MSc Data Science': 'from-purple-500 to-purple-700',
    'MSc Computer Science': 'from-green-500 to-green-700',
};

export const CoursesPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const viewParam = searchParams.get('view');
    const [loading, setLoading] = useState(true);
    const [batchesData, setBatchesData] = useState<{ [key: string]: BatchData[] }>({}); // Group by batch
    const [showArchive, setShowArchive] = useState(viewParam === 'completed');

    // Update state when URL changes (e.g. browser back)
    useEffect(() => {
        setShowArchive(viewParam === 'completed');
    }, [viewParam]);

    useEffect(() => {
        fetchCourses();
    }, [showArchive]);

    const handleToggleArchive = () => {
        const newValue = !showArchive;
        setSearchParams({ view: newValue ? 'completed' : 'current' });
    };

    const fetchCourses = async () => {
        setLoading(true);
        try {
            const data = await courseService.getCourses();

            // Calculate active batches dynamically
            const now = new Date();
            const currentYear = now.getFullYear();
            const currentMonth = now.getMonth() + 1;
            const academicYearStart = currentMonth >= 6 ? currentYear : currentYear - 1;

            const firstYearBatch = `${academicYearStart}-${academicYearStart + 2}`;
            const secondYearBatch = `${academicYearStart - 1}-${academicYearStart + 1}`;
            const activeBatches = [secondYearBatch, firstYearBatch];

            // Filter courses based on archive status (backend flag)
            // But we also want to filter the groups displayed based on the toggle
            const allCourses = data;

            // Get unique batches from data + the active ones + historical suggestions
            const dataBatches = Array.from(new Set(allCourses.map(c => c.batch || '2024-2026')));
            const historicalBatches = ['2023-2025', '2022-2024'];
            const allBatches = Array.from(new Set([...activeBatches, ...dataBatches, ...historicalBatches])).sort().reverse();

            // Group courses by batch, then by programme
            const batchGroups: { [key: string]: BatchData[] } = {};

            allBatches.forEach(batch => {
                const isActive = activeBatches.includes(batch);

                // If showArchive is false, only show active batches
                // If showArchive is true, only show non-active batches
                if (showArchive && isActive) return;
                if (!showArchive && !isActive) return;

                const batchMap = new Map<string, BatchData>();

                // Initialize all programmes for this batch
                const allProgrammes = ['MCA', 'MSc Data Science', 'MSc Computer Science'];
                allProgrammes.forEach(programme => {
                    const key = `${batch}-${programme}`;
                    batchMap.set(key, {
                        batch: batch,
                        programme: programme,
                        totalCourses: 0,
                        semesters: {},
                    });
                });

                // Filter courses for this batch
                const batchCourses = allCourses.filter((course: Course) => {
                    const courseBatch = course.batch || '2024-2026'; // Fallback
                    return courseBatch === batch;
                });

                // Add actual course data
                batchCourses.forEach((course: Course) => {
                    const key = `${batch}-${course.programme}`;
                    const batchData = batchMap.get(key);
                    if (batchData) {
                        batchData.totalCourses++;

                        if (!batchData.semesters[course.semester]) {
                            batchData.semesters[course.semester] = [];
                        }
                        batchData.semesters[course.semester].push(course);
                    }
                });

                batchGroups[batch] = Array.from(batchMap.values());
            });

            setBatchesData(batchGroups);

        } catch (error) {
            console.error('Failed to fetch courses:', error);
            toast.error('Failed to load courses');
        } finally {
            setLoading(false);
        }
    };

    const handleBatchClick = (batch: string, programme: string) => {
        navigate(`/courses/list?batch=${batch}&programme=${encodeURIComponent(programme)}`);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-start gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Periyar University</h1>
                    <p className="text-gray-600 mt-1">
                        Department of Computer Science
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        onClick={handleToggleArchive}
                        variant={showArchive ? "primary" : "secondary"}
                        icon={showArchive ? <BookOpen className="w-4 h-4" /> : <GraduationCap className="w-4 h-4" />}
                        size="sm"
                    >
                        {showArchive ? 'View Current Batches' : 'View Completed Batches'}
                    </Button>
                </div>
            </div>

            {/* Batch Content */}
            {Object.keys(batchesData).length === 0 ? (
                <div className="card text-center py-12">
                    <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {showArchive ? 'No completed batches found' : 'No courses found'}
                    </h3>
                    <p className="text-gray-500">
                        {showArchive ? 'All courses are current' : 'Add courses to get started'}
                    </p>
                </div>
            ) : (
                <div className="space-y-6">
                    {Object.entries(batchesData).map(([batchKey, batches]) => {
                        const totalCourses = batches.reduce((acc: number, b: BatchData) => acc + b.totalCourses, 0);

                        // Check if this is an active batch for the badge
                        const now = new Date();
                        const currentYear = now.getFullYear();
                        const currentMonth = now.getMonth() + 1;
                        const academicYearStart = currentMonth >= 6 ? currentYear : currentYear - 1;
                        const activeBatches = [
                            `${academicYearStart}-${academicYearStart + 2}`,
                            `${academicYearStart - 1}-${academicYearStart + 1}`
                        ];
                        const isActive = activeBatches.includes(batchKey);

                        return (
                            <div key={batchKey} className="card">
                                {/* Batch Header */}
                                <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200">
                                    <div>
                                        <div className="flex items-center gap-3 mb-1">
                                            <h2 className="text-xl font-bold text-gray-800">Batch {batchKey}</h2>
                                            {isActive ? (
                                                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                                                    Active Batch
                                                </span>
                                            ) : (
                                                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                                                    Completed Batch
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-600">
                                            {isActive ? 'Current Batch' : 'Historical Records'} - Academic Year {batchKey}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-3xl font-bold text-primary-600">
                                            {totalCourses}
                                        </p>
                                        <p className="text-xs text-gray-500 font-medium">Total Courses</p>
                                    </div>
                                </div>

                                {/* Programme Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {batches.map((batchData: BatchData) => {
                                        // Determine styles based on programme
                                        let bgClass = "bg-blue-50 hover:bg-blue-100";
                                        let iconBgClass = "bg-blue-100";
                                        let textClass = "text-blue-600";
                                        let Icon = Monitor;
                                        let subText = "Computer Applications";

                                        if (batchData.programme === 'MSc Data Science') {
                                            bgClass = "bg-purple-50 hover:bg-purple-100";
                                            iconBgClass = "bg-purple-100";
                                            textClass = "text-purple-600";
                                            Icon = BarChart3;
                                            subText = "Master of Science";
                                        } else if (batchData.programme === 'MSc Computer Science') {
                                            bgClass = "bg-green-50 hover:bg-green-100";
                                            iconBgClass = "bg-green-100";
                                            textClass = "text-green-600";
                                            Icon = Cpu;
                                            subText = "Master of Science";
                                        }

                                        return (
                                            <div
                                                key={`${batchData.batch}-${batchData.programme}`}
                                                className={`flex items-center justify-between p-4 rounded-lg transition-all duration-200 cursor-pointer border ${bgClass} border-transparent`}
                                                onClick={() => handleBatchClick(batchData.batch, batchData.programme)}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${iconBgClass}`}>
                                                        <Icon className={`w-6 h-6 ${textClass}`} />
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-gray-800">{batchData.programme}</p>
                                                        <p className="text-xs text-gray-600">{subText}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className={`text-2xl font-bold ${textClass}`}>
                                                        {batchData.totalCourses}
                                                    </span>
                                                    {batchData.totalCourses > 0 && <ArrowRight className={`w-5 h-5 ${textClass}`} />}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default CoursesPage;
