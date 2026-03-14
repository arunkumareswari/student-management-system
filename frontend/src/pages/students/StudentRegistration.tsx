import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
    ArrowLeft,
    ArrowRight,
    Check,
    User,
    Phone,
    GraduationCap,
    Camera,
} from 'lucide-react';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { studentService } from '@/services/studentService';
import { PROGRAMMES, YEARS, SEMESTERS, GENDERS, BLOOD_GROUPS, HOSTEL_STATUS, UG_DEGREES } from '@/utils/constants';
import toast from 'react-hot-toast';

// Validation Schema
const studentSchema = z.object({
    // Personal Information
    student_id: z.string()
        .regex(/^M\d{2}(MCA|DAS|CS)\d{2,}$/, 'Format: M<YY><PROG><SERIAL> (e.g., M24DAS01)'),
    full_name: z.string()
        .min(2, 'Name must be at least 2 characters')
        .max(100, 'Name too long'),
    date_of_birth: z.string()
        .refine((date) => {
            const dob = new Date(date);
            const age = (new Date().getTime() - dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
            return age >= 18 && age <= 50;
        }, 'Age must be between 18 and 50'),
    gender: z.enum(['Male', 'Female', 'Other']),
    blood_group: z.string().optional(),
    hostel_or_dayscholar: z.enum(['Hostel', 'Day Scholar']),

    // Contact Information
    personal_email: z.string().email('Invalid email'),
    university_email: z.string().email('Invalid email').optional().or(z.literal('')),
    mobile_number: z.string()
        .regex(/^\d{10}$/, 'Must be 10 digits'),
    alternate_number: z.string()
        .regex(/^\d{10}$/, 'Must be 10 digits')
        .optional()
        .or(z.literal('')),
    current_address: z.string().min(10, 'Address too short'),
    permanent_address: z.string().min(10, 'Address too short'),
    parent_name: z.string().min(2, 'Name must be at least 2 characters'),
    parent_contact: z.string().regex(/^\d{10}$/, 'Must be 10 digits'),

    // Academic Information
    programme: z.enum(['MCA', 'MSc Data Science', 'MSc Computer Science']),
    year_of_study: z.enum(['1st Year', '2nd Year']),
    batch: z.string()
        .regex(/^\d{4}-\d{4}$/, 'Format: YYYY-YYYY (e.g., 2024-2026)'),
    admission_date: z.string(),
    current_semester: z.enum(['1', '2', '3', '4']),

    // UG Background
    ug_degree: z.string().optional().or(z.literal('')),
    ug_specialization: z.string().optional().or(z.literal('')),
    ug_university: z.string().optional().or(z.literal('')),
    ug_percentage: z.string()
        .optional()
        .refine((val) => !val || (parseFloat(val) >= 0 && parseFloat(val) <= 100),
            'Percentage must be between 0 and 100'),
    ug_year_of_passing: z.string()
        .optional()
        .refine((val) => !val || (parseInt(val) >= 2000 && parseInt(val) <= new Date().getFullYear()),
            'Invalid year'),
});

type StudentFormData = z.infer<typeof studentSchema>;

const steps = [
    { id: 1, name: 'Personal Info', icon: User },
    { id: 2, name: 'Contact Details', icon: Phone },
    { id: 3, name: 'Academic Info', icon: GraduationCap },
    { id: 4, name: 'UG Background', icon: GraduationCap },
];

export const StudentRegistration: React.FC = () => {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string>('');

    const {
        register,
        handleSubmit,
        formState: { errors },
        trigger,
        watch,
    } = useForm<StudentFormData>({
        resolver: zodResolver(studentSchema),
        mode: 'onChange',
    });

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                toast.error('File size must be less than 2MB');
                return;
            }
            setProfilePhoto(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const nextStep = async () => {
        let fieldsToValidate: (keyof StudentFormData)[] = [];

        switch (currentStep) {
            case 1:
                fieldsToValidate = [
                    'student_id',
                    'full_name',
                    'date_of_birth',
                    'gender',
                    'blood_group',
                    'hostel_or_dayscholar',
                ];
                break;
            case 2:
                fieldsToValidate = [
                    'personal_email',
                    'university_email',
                    'mobile_number',
                    'alternate_number',
                    'current_address',
                    'permanent_address',
                    'parent_name',
                    'parent_contact',
                ];
                break;
            case 3:
                fieldsToValidate = [
                    'programme',
                    'year_of_study',
                    'batch',
                    'admission_date',
                    'current_semester',
                ];
                break;
        }

        const isValid = await trigger(fieldsToValidate);
        if (isValid) {
            setCurrentStep((prev) => Math.min(prev + 1, steps.length));
        }
    };

    const prevStep = () => {
        setCurrentStep((prev) => Math.max(prev - 1, 1));
    };

    const onSubmit = async (data: StudentFormData) => {
        setIsSubmitting(true);
        try {
            // Convert empty strings to undefined for optional fields
            const cleanedData = {
                ...data,
                university_email: data.university_email || undefined,
                alternate_number: data.alternate_number || undefined,
                blood_group: data.blood_group || undefined,
                ug_degree: data.ug_degree || undefined,
                ug_specialization: data.ug_specialization || undefined,
                ug_university: data.ug_university || undefined,
                ug_percentage: data.ug_percentage ? parseFloat(data.ug_percentage) : undefined,
                ug_year_of_passing: data.ug_year_of_passing ? parseInt(data.ug_year_of_passing) : undefined,
            };

            // Create student
            const student = await studentService.createStudent(cleanedData as any);

            // Upload photo if provided
            if (profilePhoto) {
                await studentService.uploadPhoto(student.id, profilePhoto);
            }

            toast.success('Student registered successfully!');
            navigate('/students');
        } catch (error: any) {
            const message = error.response?.data?.detail || 'Registration failed';
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-10">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/students')}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Student Registration</h1>
                    <p className="text-gray-600 mt-1">Fill in the student details</p>
                </div>
            </div>

            {/* Progress Steps */}
            <div className="card">
                <div className="flex items-center justify-between">
                    {steps.map((step, index) => (
                        <React.Fragment key={step.id}>
                            <div className="flex flex-col items-center">
                                <div
                                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${currentStep > step.id
                                        ? 'bg-green-500 text-white'
                                        : currentStep === step.id
                                            ? 'bg-primary-600 text-white'
                                            : 'bg-gray-200 text-gray-600'
                                        }`}
                                >
                                    {currentStep > step.id ? (
                                        <Check className="w-6 h-6" />
                                    ) : (
                                        <step.icon className="w-6 h-6" />
                                    )}
                                </div>
                                <span
                                    className={`text-sm mt-2 font-medium ${currentStep >= step.id ? 'text-gray-800' : 'text-gray-500'
                                        }`}
                                >
                                    {step.name}
                                </span>
                            </div>
                            {index < steps.length - 1 && (
                                <div
                                    className={`flex-1 h-1 mx-4 transition-colors ${currentStep > step.id ? 'bg-green-500' : 'bg-gray-200'
                                        }`}
                                />
                            )}
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="card">
                    {/* Step 1: Personal Information */}
                    {currentStep === 1 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">
                                Personal Information
                            </h3>

                            {/* Profile Photo */}
                            <div className="flex items-center gap-4">
                                <div className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center">
                                    {photoPreview ? (
                                        <img
                                            src={photoPreview}
                                            alt="Preview"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <Camera className="w-10 h-10 text-gray-400" />
                                    )}
                                </div>
                                <div>
                                    <label
                                        htmlFor="photo"
                                        className="btn-secondary cursor-pointer inline-block"
                                    >
                                        <Camera className="w-4 h-4 mr-2 inline" />
                                        Upload Photo
                                    </label>
                                    <input
                                        id="photo"
                                        type="file"
                                        accept="image/*"
                                        onChange={handlePhotoChange}
                                        className="hidden"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Max 2MB (JPG, PNG, GIF)
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Input
                                    {...register('student_id')}
                                    label="Student ID *"
                                    placeholder="M24MCA01, M24DAS01, M24CS01"
                                    error={errors.student_id?.message}
                                />

                                <Input
                                    {...register('full_name')}
                                    label="Full Name *"
                                    placeholder="Enter full name"
                                    error={errors.full_name?.message}
                                />

                                <Input
                                    {...register('date_of_birth')}
                                    type="date"
                                    label="Date of Birth *"
                                    error={errors.date_of_birth?.message}
                                />

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Gender *
                                    </label>
                                    <select {...register('gender')} className="input-field">
                                        <option value="">Select Gender</option>
                                        {GENDERS.map((g) => (
                                            <option key={g} value={g}>
                                                {g}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.gender && (
                                        <p className="mt-1 text-sm text-red-600">{errors.gender.message}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Blood Group
                                    </label>
                                    <select {...register('blood_group')} className="input-field">
                                        <option value="">Select Blood Group</option>
                                        {BLOOD_GROUPS.map((bg) => (
                                            <option key={bg} value={bg}>
                                                {bg}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Hostel / Day Scholar *
                                    </label>
                                    <select {...register('hostel_or_dayscholar')} className="input-field">
                                        <option value="">Select</option>
                                        {HOSTEL_STATUS.map((status) => (
                                            <option key={status} value={status}>
                                                {status}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.hostel_or_dayscholar && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.hostel_or_dayscholar.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Contact Information */}
                    {currentStep === 2 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">
                                Contact Information
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Input
                                    {...register('personal_email')}
                                    type="email"
                                    label="Personal Email *"
                                    placeholder="student@gmail.com"
                                    error={errors.personal_email?.message}
                                />

                                <Input
                                    {...register('university_email')}
                                    type="email"
                                    label="University Email"
                                    placeholder="student@periyaruniversity.ac.in"
                                    error={errors.university_email?.message}
                                />

                                <Input
                                    {...register('mobile_number')}
                                    label="Mobile Number *"
                                    placeholder="9876543210"
                                    error={errors.mobile_number?.message}
                                />

                                <Input
                                    {...register('alternate_number')}
                                    label="Alternate Number"
                                    placeholder="9876543211"
                                    error={errors.alternate_number?.message}
                                />
                            </div>

                            <Input
                                {...register('current_address')}
                                label="Current Address *"
                                placeholder="Room/Flat, Building, Street, Area, City - Pincode"
                                error={errors.current_address?.message}
                            />

                            <Input
                                {...register('permanent_address')}
                                label="Permanent Address *"
                                placeholder="House, Street, Area, City, District - Pincode"
                                error={errors.permanent_address?.message}
                            />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Input
                                    {...register('parent_name')}
                                    label="Parent/Guardian Name *"
                                    placeholder="Enter parent name"
                                    error={errors.parent_name?.message}
                                />

                                <Input
                                    {...register('parent_contact')}
                                    label="Parent/Guardian Contact *"
                                    placeholder="9876543212"
                                    error={errors.parent_contact?.message}
                                />
                            </div>
                        </div>
                    )}

                    {/* Step 3: Academic Information */}
                    {currentStep === 3 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">
                                Academic Information
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Programme *
                                    </label>
                                    <select {...register('programme')} className="input-field">
                                        <option value="">Select Programme</option>
                                        {PROGRAMMES.map((prog) => (
                                            <option key={prog} value={prog}>
                                                {prog}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.programme && (
                                        <p className="mt-1 text-sm text-red-600">{errors.programme.message}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Year of Study *
                                    </label>
                                    <select {...register('year_of_study')} className="input-field">
                                        <option value="">Select Year</option>
                                        {YEARS.map((year) => (
                                            <option key={year} value={year}>
                                                {year}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.year_of_study && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.year_of_study.message}
                                        </p>
                                    )}
                                </div>

                                <Input
                                    {...register('batch')}
                                    label="Batch *"
                                    placeholder="2024-2026"
                                    error={errors.batch?.message}
                                />

                                <Input
                                    {...register('admission_date')}
                                    type="date"
                                    label="Admission Date *"
                                    error={errors.admission_date?.message}
                                />

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Current Semester *
                                    </label>
                                    <select {...register('current_semester')} className="input-field">
                                        <option value="">Select Semester</option>
                                        {SEMESTERS.map((sem) => (
                                            <option key={sem} value={sem}>
                                                Semester {sem}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.current_semester && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.current_semester.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 4: UG Background */}
                    {currentStep === 4 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">
                                UG Educational Background
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        UG Degree
                                    </label>
                                    <select {...register('ug_degree')} className="input-field">
                                        <option value="">Select Degree</option>
                                        {UG_DEGREES.map((degree) => (
                                            <option key={degree} value={degree}>
                                                {degree}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <Input
                                    {...register('ug_specialization')}
                                    label="Specialization"
                                    placeholder="e.g., Computer Science"
                                    error={errors.ug_specialization?.message}
                                />

                                <Input
                                    {...register('ug_university')}
                                    label="University"
                                    placeholder="e.g., Anna University"
                                    error={errors.ug_university?.message}
                                />

                                <Input
                                    {...register('ug_percentage')}
                                    type="number"
                                    step="0.01"
                                    label="Percentage / CGPA"
                                    placeholder="85.5"
                                    error={errors.ug_percentage?.message}
                                />

                                <Input
                                    {...register('ug_year_of_passing')}
                                    type="number"
                                    label="Year of Passing"
                                    placeholder="2024"
                                    error={errors.ug_year_of_passing?.message}
                                />
                            </div>

                            {/* Review Section */}
                            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                                <h4 className="font-semibold text-blue-800 mb-2">Review & Submit</h4>
                                <p className="text-sm text-blue-700">
                                    Please review all the information before submitting. A unique QR code
                                    will be generated for this student upon successful registration.
                                </p>
                            </div>
                        </div>
                    )}

                </div>

                {/* Navigation Buttons */}
                <div className="flex justify-between mt-10">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={prevStep}
                        disabled={currentStep === 1}
                        icon={<ArrowLeft className="w-4 h-4" />}
                    >
                        Previous
                    </Button>

                    {currentStep < steps.length ? (
                        <Button
                            type="button"
                            onClick={nextStep}
                            icon={<ArrowRight className="w-4 h-4" />}
                        >
                            Next
                        </Button>
                    ) : (
                        <Button
                            type="submit"
                            isLoading={isSubmitting}
                            icon={!isSubmitting && <Check className="w-4 h-4" />}
                        >
                            Submit Registration
                        </Button>
                    )}
                </div>
            </form>
        </div>
    );
};

export default StudentRegistration;
