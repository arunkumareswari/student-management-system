import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, MapPin, Calendar, User, GraduationCap, Award, Calculator } from 'lucide-react';
import { studentService } from '@/services/studentService';
import { Student } from '@/types/student.types';
import { Button } from '@/components/common/Button';
import toast from 'react-hot-toast';
import QRCode from 'qrcode';

export const StudentDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [student, setStudent] = useState<Student | null>(null);
    const [loading, setLoading] = useState(true);
    const qrCanvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (id) {
            fetchStudent();
        }
    }, [id]);

    const fetchStudent = async () => {
        setLoading(true);
        try {
            const data = await studentService.getStudent(Number(id));
            setStudent(data);
        } catch (error) {
            toast.error('Failed to fetch student details');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const generateQRCode = async () => {
        if (student && qrCanvasRef.current) {
            try {
                await QRCode.toCanvas(qrCanvasRef.current, student.qr_code_hash, {
                    width: 200,
                    margin: 2,
                    color: {
                        dark: '#000000',
                        light: '#FFFFFF',
                    },
                });
            } catch (error) {
                console.error('Error generating QR code:', error);
            }
        }
    };

    useEffect(() => {
        if (student) {
            generateQRCode();
        }
    }, [student]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (!student) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500">Student not found</p>
                <Button onClick={() => navigate('/students')} className="mt-4">
                    Back to Students
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                    <ArrowLeft className="w-5 h-5 text-gray-600" />
                </button>
                <div className="flex-1">
                    <h1 className="text-2xl font-bold text-gray-800">Student Details</h1>
                    <p className="text-gray-600">View complete student information</p>
                </div>
                <Button onClick={() => navigate(`/students/${id}/edit`)}>
                    Edit Student
                </Button>
            </div>

            {/* Profile Card */}
            <div className="card bg-gradient-to-br from-blue-50 via-white to-purple-50">
                <div className="flex flex-row gap-6 items-start">
                    {/* Left Side - Profile Photo and Info */}
                    <div className="flex-1 min-w-0">
                        {/* Profile Photo and Status Badge Row */}
                        <div className="flex items-start gap-6 mb-6">
                            {/* Profile Photo */}
                            <div className="w-32 h-32 rounded-xl bg-gray-100 overflow-hidden flex items-center justify-center flex-shrink-0">
                                {student.profile_photo_url ? (
                                    <img
                                        src={`http://localhost:8000${student.profile_photo_url}`}
                                        alt={student.full_name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <User className="w-16 h-16 text-gray-400" />
                                )}
                            </div>

                            {/* Status and Marks Container */}
                            <div className="flex-1 flex flex-col gap-4 min-w-0">
                                <div className="flex-shrink-0">
                                    <span className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-semibold border ${student.status === 'Active'
                                        ? 'bg-green-50 text-green-700 border-green-200'
                                        : student.status === 'Graduated'
                                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                                            : student.status === 'Discontinued'
                                                ? 'bg-red-50 text-red-700 border-red-200'
                                                : student.status === 'Inactive'
                                                    ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                                                    : 'bg-gray-50 text-gray-700 border-gray-200'
                                        }`}>
                                        {student.status}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Internal Marks Box */}
                                    <div
                                        onClick={() => navigate(`/students/${id}/marks/internal`)}
                                        className="flex items-center gap-3 p-4 bg-white rounded-xl border-2 border-dashed border-blue-200 hover:border-blue-400 hover:bg-blue-50 transition-all cursor-pointer group shadow-sm"
                                    >
                                        <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                                            <Calculator className="w-6 h-6 text-blue-600" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs text-blue-600 font-bold uppercase tracking-wider">Internal Marks</p>
                                            <p className="text-lg font-extrabold text-gray-800 truncate">CIA, Model & CA</p>
                                            <p className="text-[10px] text-blue-400 font-medium">Click to view details</p>
                                        </div>
                                    </div>

                                    {/* Semester Marks Box */}
                                    <div
                                        onClick={() => navigate(`/students/${id}/marks/semester`)}
                                        className="flex items-center gap-3 p-4 bg-white rounded-xl border-2 border-dashed border-purple-200 hover:border-purple-400 hover:bg-purple-50 transition-all cursor-pointer group shadow-sm"
                                    >
                                        <div className="p-2 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
                                            <GraduationCap className="w-6 h-6 text-purple-600" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs text-purple-600 font-bold uppercase tracking-wider">Semester Marks</p>
                                            <p className="text-lg font-extrabold text-gray-800 truncate">Final Results & SGPA</p>
                                            <p className="text-[10px] text-purple-400 font-medium">Click to view details</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Student Name and Details */}
                        <div className="flex flex-col md:flex-row gap-6">
                            {/* Basic Info */}
                            <div className="flex-1">
                                <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                                    {student.full_name}
                                </h2>
                                <p className="text-lg text-primary-600 font-semibold mb-4">{student.student_id}</p>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                    <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                                        <div className="p-2 bg-blue-100 rounded-lg">
                                            <GraduationCap className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-blue-600 font-medium">Programme</p>
                                            <p className="font-semibold text-gray-800">{student.programme}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg border border-purple-100">
                                        <div className="p-2 bg-purple-100 rounded-lg">
                                            <Award className="w-5 h-5 text-purple-600" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-purple-600 font-medium">Year - Semester</p>
                                            <p className="font-semibold text-gray-800">{student.year_of_study} - Sem {student.current_semester}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-100">
                                        <div className="p-2 bg-green-100 rounded-lg">
                                            <Calendar className="w-5 h-5 text-green-600" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-green-600 font-medium">Batch</p>
                                            <p className="font-semibold text-gray-800">{student.batch}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg border border-orange-100">
                                        <div className="p-2 bg-orange-100 rounded-lg">
                                            <Award className="w-5 h-5 text-orange-600" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-orange-600 font-medium">CGPA</p>
                                            <p className="font-semibold text-gray-800">
                                                {typeof student.cgpa === 'number' ? student.cgpa.toFixed(2) : 'N/A'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Side - QR Code */}
                    <div className="flex-shrink-0">
                        <div className="rounded-xl p-4 bg-white border border-gray-200">
                            <div className="text-center mb-3">
                                <p className="text-sm font-semibold text-gray-700">Student QR Code</p>
                                <p className="text-xs text-gray-500">Scan for verification</p>
                            </div>
                            <div className="flex items-center justify-center bg-gray-50 p-3 rounded-lg">
                                <canvas ref={qrCanvasRef} className="max-w-full" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Contact Information */}
            <div className="card bg-gradient-to-br from-indigo-50 via-white to-blue-50">
                <h3 className="text-lg font-semibold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent mb-4">Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                        <Mail className="w-5 h-5 text-indigo-500 mt-1" />
                        <div>
                            <p className="text-xs text-indigo-600 font-medium">Personal Email</p>
                            <p className="font-semibold text-gray-800">{student.personal_email}</p>
                        </div>
                    </div>
                    {student.university_email && (
                        <div className="flex items-start gap-3">
                            <Mail className="w-5 h-5 text-blue-500 mt-1" />
                            <div>
                                <p className="text-xs text-blue-600 font-medium">University Email</p>
                                <p className="font-semibold text-gray-800">{student.university_email}</p>
                            </div>
                        </div>
                    )}
                    <div className="flex items-start gap-3">
                        <Phone className="w-5 h-5 text-indigo-500 mt-1" />
                        <div>
                            <p className="text-xs text-indigo-600 font-medium">Mobile</p>
                            <p className="font-semibold text-gray-800">{student.mobile_number}</p>
                        </div>
                    </div>
                    {student.alternate_number && (
                        <div className="flex items-start gap-3">
                            <Phone className="w-5 h-5 text-blue-500 mt-1" />
                            <div>
                                <p className="text-xs text-blue-600 font-medium">Alternate</p>
                                <p className="font-semibold text-gray-800">{student.alternate_number}</p>
                            </div>
                        </div>
                    )}
                    <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-indigo-500 mt-1" />
                        <div>
                            <p className="text-xs text-indigo-600 font-medium">Current Address</p>
                            <p className="font-semibold text-gray-800">{student.current_address}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-blue-500 mt-1" />
                        <div>
                            <p className="text-xs text-blue-600 font-medium">Permanent Address</p>
                            <p className="font-semibold text-gray-800">{student.permanent_address}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Personal Information */}
            <div className="card bg-gradient-to-br from-teal-50 via-white to-cyan-50">
                <h3 className="text-lg font-semibold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent mb-4">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <p className="text-xs text-teal-600 font-medium">Date of Birth</p>
                        <p className="font-semibold text-gray-800">{student.date_of_birth}</p>
                    </div>
                    <div>
                        <p className="text-xs text-cyan-600 font-medium">Gender</p>
                        <p className="font-semibold text-gray-800">{student.gender}</p>
                    </div>
                    <div>
                        <p className="text-xs text-teal-600 font-medium">Blood Group</p>
                        <p className="font-semibold text-gray-800">{student.blood_group || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-cyan-600 font-medium">Residence</p>
                        <p className="font-semibold text-gray-800">{student.hostel_or_dayscholar}</p>
                    </div>
                    <div>
                        <p className="text-xs text-teal-600 font-medium">Parent Name</p>
                        <p className="font-semibold text-gray-800">{student.parent_name}</p>
                    </div>
                    <div>
                        <p className="text-xs text-cyan-600 font-medium">Parent Contact</p>
                        <p className="font-semibold text-gray-800">{student.parent_contact}</p>
                    </div>
                </div>
            </div>

            {/* Academic Information */}
            <div className="card bg-gradient-to-br from-amber-50 via-white to-orange-50">
                <h3 className="text-lg font-semibold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-4">UG Educational Background</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <p className="text-xs text-amber-600 font-medium">Degree</p>
                        <p className="font-semibold text-gray-800">{student.ug_degree || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-orange-600 font-medium">Specialization</p>
                        <p className="font-semibold text-gray-800">{student.ug_specialization || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-amber-600 font-medium">University</p>
                        <p className="font-semibold text-gray-800">{student.ug_university || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-xs text-orange-600 font-medium">Percentage</p>
                        <p className="font-semibold text-gray-800">
                            {student.ug_percentage ? `${student.ug_percentage}%` : 'N/A'}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-amber-600 font-medium">Year of Passing</p>
                        <p className="font-semibold text-gray-800">{student.ug_year_of_passing || 'N/A'}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentDetail;
