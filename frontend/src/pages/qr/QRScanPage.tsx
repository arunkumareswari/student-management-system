import React, { useState } from 'react';
import { QrCode, Search, AlertTriangle, GraduationCap, Calendar, Phone, Home, CheckCircle2 } from 'lucide-react';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { qrService } from '@/services/qrService';
import { studentService } from '@/services/studentService';
import { QRScanResult as QRScanResultType, Student } from '@/types/student.types';
import toast from 'react-hot-toast';

export const QRScanPage: React.FC = () => {
    const [scanResult, setScanResult] = useState<QRScanResultType | null>(null);
    const [manualHash, setManualHash] = useState('');
    const [isManualLoading, setIsManualLoading] = useState(false);
    const [manualStudentId, setManualStudentId] = useState('');
    const [isStudentIdLoading, setIsStudentIdLoading] = useState(false);
    const [scanHistory, setScanHistory] = useState<QRScanResultType[]>([]);

    const handleScan = async (qrHash: string) => {
        try {
            const result = await qrService.scanQR(qrHash);
            updateResult(result);
            toast.success('QR Code scanned successfully!');
        } catch (error: any) {
            const message = error.response?.data?.detail || 'Invalid QR code';
            toast.error(message);
        }
    };

    const updateResult = (result: QRScanResultType) => {
        setScanResult(result);
        // Add to history
        setScanHistory((prev) => {
            const filtered = prev.filter((item) => item.student_id !== result.student_id);
            return [result, ...filtered].slice(0, 5); // Keep last 5
        });
    };

    const handleManualLookup = async () => {
        if (!manualHash.trim()) {
            toast.error('Please enter a QR hash');
            return;
        }

        setIsManualLoading(true);
        try {
            await handleScan(manualHash.trim());
            setManualHash('');
        } finally {
            setIsManualLoading(false);
        }
    };

    const handleStudentIdLookup = async () => {
        if (!manualStudentId.trim()) {
            toast.error('Please enter a Student ID');
            return;
        }

        setIsStudentIdLoading(true);
        try {
            const student: Student = await studentService.getStudentByStudentId(manualStudentId.trim().toUpperCase());
            
            // Map Student model to QRScanResultType
            const result: QRScanResultType = {
                student_id: student.student_id,
                full_name: student.full_name,
                programme: student.programme,
                year_of_study: student.year_of_study,
                mobile_number: student.mobile_number,
                hostel_or_dayscholar: student.hostel_or_dayscholar,
                profile_photo_url: student.profile_photo_url,
                status: student.status
            };

            updateResult(result);
            setManualStudentId('');
            toast.success('Student found!');
        } catch (error: any) {
            const message = error.response?.data?.detail || 'Student not found';
            toast.error(message);
        } finally {
            setIsStudentIdLoading(false);
        }
    };

    const handleHistoryClick = (item: QRScanResultType) => {
        setScanResult(item);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">QR Code Scanner</h1>
                <p className="text-gray-600 mt-1">
                    Scan student QR codes to view their information
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left: Manual Entry */}
                <div className="space-y-6">
                    {/* Student ID Lookup */}
                    <div className="card border-primary-100 bg-primary-50/10">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <Search className="w-5 h-5 text-primary-600" />
                            Student ID Lookup
                        </h3>
                        <p className="text-sm text-gray-600 mb-4">
                            Directly enter the Student ID to fetch details:
                        </p>
                        <div className="flex gap-2">
                            <Input
                                value={manualStudentId}
                                onChange={(e) => setManualStudentId(e.target.value)}
                                placeholder="Ex. M24DAS01"
                                onKeyPress={(e) => e.key === 'Enter' && handleStudentIdLookup()}
                            />
                            <Button
                                onClick={handleStudentIdLookup}
                                isLoading={isStudentIdLoading}
                                icon={<Search className="w-4 h-4" />}
                            >
                                Search
                            </Button>
                        </div>
                    </div>

                    {/* QR Hash Lookup */}
                    <div className="card">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                            <QrCode className="w-5 h-5" />
                            QR Hash Lookup
                        </h3>
                        <p className="text-sm text-gray-600 mb-4">
                            Enter the QR hash to look up student details:
                        </p>
                        <div className="flex gap-2">
                            <Input
                                value={manualHash}
                                onChange={(e) => setManualHash(e.target.value)}
                                placeholder="Enter QR hash..."
                                onKeyPress={(e) => e.key === 'Enter' && handleManualLookup()}
                            />
                            <Button
                                onClick={handleManualLookup}
                                variant="secondary"
                                isLoading={isManualLoading}
                                icon={<Search className="w-4 h-4" />}
                            >
                                Lookup
                            </Button>
                        </div>
                    </div>

                    {/* Instructions */}
                    <div className="card bg-blue-50 border-blue-200">
                        <h4 className="font-semibold text-blue-800 mb-2">Instructions:</h4>
                        <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
                            <li>Search using **Student ID** for quick access</li>
                            <li>Or enter the **QR hash** from the student's ID card</li>
                            <li>Student details will appear on the right side</li>
                            <li>Recent lookups are stored in the history below</li>
                        </ul>
                    </div>
                </div>

                {/* Right: Result / History */}
                <div className="space-y-6">
                    {/* Scan Result */}
                    {scanResult ? (
                        <div className="card">
                            {/* Header with Photo */}
                            <div className="flex items-center gap-4 pb-6 border-b border-gray-200">
                                <div className="w-20 h-20 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                                    {scanResult.profile_photo_url ? (
                                        <img
                                            src={`http://localhost:8000${scanResult.profile_photo_url}`}
                                            alt={scanResult.full_name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-gray-500">
                                            {scanResult.full_name.charAt(0)}
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-xl font-bold text-gray-800">{scanResult.full_name}</h3>
                                    <p className="text-primary-600 font-mono font-semibold">
                                        {scanResult.student_id}
                                    </p>
                                    <span
                                        className={`inline-block mt-1 px-3 py-1 text-xs font-semibold rounded-full ${scanResult.status === 'Active'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-gray-100 text-gray-800'
                                            }`}
                                    >
                                        {scanResult.status}
                                    </span>
                                </div>
                            </div>

                            {/* Details */}
                            <div className="space-y-4 mt-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <GraduationCap className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Programme</p>
                                        <p className="font-semibold text-gray-800">{scanResult.programme}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                        <Calendar className="w-5 h-5 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Year of Study</p>
                                        <p className="font-semibold text-gray-800">{scanResult.year_of_study}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                        <Phone className="w-5 h-5 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Mobile Number</p>
                                        <p className="font-semibold text-gray-800">{scanResult.mobile_number}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                        <Home className="w-5 h-5 text-orange-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Residence</p>
                                        <p className="font-semibold text-gray-800">
                                            {scanResult.hostel_or_dayscholar}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Verified Badge */}
                            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                                <div className="flex items-center gap-2 text-green-800">
                                    <CheckCircle2 className="w-5 h-5" />
                                    <span className="font-semibold">Verified Student</span>
                                </div>
                                <p className="text-sm text-green-700 mt-1">
                                    QR code successfully validated
                                </p>
                            </div>

                            {/* Close Button */}
                            <Button onClick={() => setScanResult(null)} variant="secondary" className="w-full mt-6">
                                Close
                            </Button>
                        </div>
                    ) : (
                        <div className="card">
                            <div className="text-center py-12">
                                <QrCode className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500">No QR code scanned yet</p>
                                <p className="text-sm text-gray-400 mt-2">
                                    Enter a QR hash to view student details
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Scan History */}
                    {scanHistory.length > 0 && (
                        <div className="card">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">
                                Recent Scans
                            </h3>
                            <div className="space-y-2">
                                {scanHistory.map((item, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handleHistoryClick(item)}
                                        className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors text-left"
                                    >
                                        <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                                            {item.profile_photo_url ? (
                                                <img
                                                    src={`http://localhost:8000${item.profile_photo_url}`}
                                                    alt={item.full_name}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-500 font-semibold">
                                                    {item.full_name.charAt(0)}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-gray-800 truncate">
                                                {item.full_name}
                                            </p>
                                            <p className="text-sm text-gray-600 font-mono">
                                                {item.student_id}
                                            </p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Important Notice */}
            <div className="card bg-yellow-50 border-yellow-200">
                <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                        <h4 className="font-semibold text-yellow-800">Privacy Notice</h4>
                        <p className="text-sm text-yellow-700 mt-1">
                            This scanner shows limited student information for privacy protection.
                            Only basic details like name, ID, programme, and contact are displayed.
                            Full academic records are accessible only through the admin panel.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QRScanPage;
