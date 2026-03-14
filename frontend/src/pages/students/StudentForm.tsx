import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Save } from 'lucide-react';

import { studentSchema, StudentFormData } from '@/lib/schemas/studentSchema';
import { studentService } from '@/services/studentService';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';

const StudentForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = Boolean(id);
    const [loading, setLoading] = React.useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<StudentFormData>({
        resolver: zodResolver(studentSchema),
        defaultValues: {
            hostel_or_dayscholar: 'Hostel',
            gender: 'Male',
            programme: 'MCA',
            year_of_study: '1st Year',
            current_semester: '1',
        },
    });

    React.useEffect(() => {
        if (isEditMode && id) {
            const fetchStudent = async () => {
                try {
                    setLoading(true);
                    const student = await studentService.getStudent(Number(id));
                    // Reset form with student data
                    // Need to match fields perfectly or manually set them
                    reset(student as unknown as StudentFormData);
                } catch (error) {
                    toast.error('Failed to load student details');
                    navigate('/students');
                } finally {
                    setLoading(false);
                }
            };
            fetchStudent();
        }
    }, [id, isEditMode, navigate, reset]);

    const onSubmit = async (data: StudentFormData) => {
        try {
            setLoading(true);
            if (isEditMode && id) {
                await studentService.updateStudent(Number(id), data);
                toast.success('Student updated successfully');
            } else {
                await studentService.createStudent(data);
                toast.success('Student created successfully');
            }
            navigate(isEditMode ? `/students/${id}` : '/students');
        } catch (error: any) {
            console.error(error);
            toast.error(error.response?.data?.detail || 'Failed to save student');
        } finally {
            setLoading(false);
        }
    };

    const SectionTitle = ({ title }: { title: string }) => (
        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4 mt-6 first:mt-0">
            {title}
        </h3>
    );

    return (
        <div className="space-y-6 pb-10">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate(isEditMode ? `/students/${id}` : '/students')}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">
                            {isEditMode ? 'Edit Student' : 'Add New Student'}
                        </h1>
                        <p className="text-gray-500">
                            {isEditMode ? 'Update student details' : 'Register a new student'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Form Container */}
            <div className="max-w-4xl mx-auto">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="card">

                        {/* Personal Information */}
                        <div>
                            <SectionTitle title="Personal Information" />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Input
                                    label="Full Name"
                                    {...register('full_name')}
                                    error={errors.full_name?.message}
                                    placeholder="Ex. John Doe"
                                />
                                <Input
                                    label="Student ID"
                                    {...register('student_id')}
                                    error={errors.student_id?.message}
                                    placeholder="Ex. M24DAS01"
                                    disabled={isEditMode} // Cannot change ID after creation usually
                                />
                                <Input
                                    label="Date of Birth"
                                    type="date"
                                    {...register('date_of_birth')}
                                    error={errors.date_of_birth?.message}
                                />

                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700">Gender</label>
                                    <select
                                        {...register('gender')}
                                        className="input-field"
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                    {errors.gender && (
                                        <p className="text-sm text-red-500">{errors.gender.message}</p>
                                    )}
                                </div>

                                <Input
                                    label="Blood Group"
                                    {...register('blood_group')}
                                    error={errors.blood_group?.message}
                                    placeholder="Ex. O+"
                                />

                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700">Residence Type</label>
                                    <select
                                        {...register('hostel_or_dayscholar')}
                                        className="input-field"
                                    >
                                        <option value="Hostel">Hostel</option>
                                        <option value="Day Scholar">Day Scholar</option>
                                    </select>
                                    {errors.hostel_or_dayscholar && (
                                        <p className="text-sm text-red-500">{errors.hostel_or_dayscholar.message}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Academic Information */}
                        <div>
                            <SectionTitle title="Academic Information" />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700">Programme</label>
                                    <select
                                        {...register('programme')}
                                        className="input-field"
                                    >
                                        <option value="MCA">MCA</option>
                                        <option value="MSc Data Science">MSc Data Science</option>
                                        <option value="MSc Computer Science">MSc Computer Science</option>
                                    </select>
                                    {errors.programme && (
                                        <p className="text-sm text-red-500">{errors.programme.message}</p>
                                    )}
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700">Year of Study</label>
                                    <select
                                        {...register('year_of_study')}
                                        className="input-field"
                                    >
                                        <option value="1st Year">1st Year</option>
                                        <option value="2nd Year">2nd Year</option>
                                    </select>
                                    {errors.year_of_study && (
                                        <p className="text-sm text-red-500">{errors.year_of_study.message}</p>
                                    )}
                                </div>

                                <Input
                                    label="Batch"
                                    {...register('batch')}
                                    error={errors.batch?.message}
                                    placeholder="Ex. 2024-2026"
                                />

                                <Input
                                    label="Admission Date"
                                    type="date"
                                    {...register('admission_date')}
                                    error={errors.admission_date?.message}
                                />

                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700">Current Semester</label>
                                    <select
                                        {...register('current_semester')}
                                        className="input-field"
                                    >
                                        <option value="1">Semester 1</option>
                                        <option value="2">Semester 2</option>
                                        <option value="3">Semester 3</option>
                                        <option value="4">Semester 4</option>
                                    </select>
                                    {errors.current_semester && (
                                        <p className="text-sm text-red-500">{errors.current_semester.message}</p>
                                    )}
                                </div>

                                {isEditMode && (
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-gray-700">Student Status</label>
                                        <select
                                            {...register('status')}
                                            className="input-field"
                                        >
                                            <option value="Active">Active</option>
                                            <option value="Inactive">Inactive</option>
                                            <option value="Graduated">Graduated</option>
                                            <option value="Discontinued">Discontinued</option>
                                        </select>
                                        {errors.status && (
                                            <p className="text-sm text-red-500">{errors.status.message}</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Contact Information */}
                        <div>
                            <SectionTitle title="Contact Information" />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Input
                                    label="Personal Email"
                                    type="email"
                                    {...register('personal_email')}
                                    error={errors.personal_email?.message}
                                    placeholder="student@example.com"
                                />
                                <Input
                                    label="University Email"
                                    type="email"
                                    {...register('university_email')}
                                    error={errors.university_email?.message}
                                    placeholder="id@periyaruniversity.ac.in"
                                />
                                <Input
                                    label="Mobile Number"
                                    {...register('mobile_number')}
                                    error={errors.mobile_number?.message}
                                    placeholder="10-digit number"
                                />
                                <Input
                                    label="Parent Name"
                                    {...register('parent_name')}
                                    error={errors.parent_name?.message}
                                    placeholder="Father/Guardian Name"
                                />
                                <Input
                                    label="Parent Contact"
                                    {...register('parent_contact')}
                                    error={errors.parent_contact?.message}
                                    placeholder="Parent's mobile number"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-6 mt-6">
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700">Current Address</label>
                                    <textarea
                                        {...register('current_address')}
                                        className="input-field min-h-[80px]"
                                        placeholder="Full address where student currently resides"
                                    />
                                    {errors.current_address && (
                                        <p className="text-sm text-red-500">{errors.current_address.message}</p>
                                    )}
                                </div>

                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700">Permanent Address</label>
                                    <textarea
                                        {...register('permanent_address')}
                                        className="input-field min-h-[80px]"
                                        placeholder="Permanent residential address"
                                    />
                                    {errors.permanent_address && (
                                        <p className="text-sm text-red-500">{errors.permanent_address.message}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* UG Background */}
                        <div>
                            <SectionTitle title="Undergraduate Details" />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Input
                                    label="UG Degree"
                                    {...register('ug_degree')}
                                    error={errors.ug_degree?.message}
                                    placeholder="Ex. BCA, B.Sc CS"
                                />
                                <Input
                                    label="University"
                                    {...register('ug_university')}
                                    error={errors.ug_university?.message}
                                    placeholder="Previous University Name"
                                />
                                <Input
                                    label="Percentage/CGPA"
                                    type="number"
                                    step="0.01"
                                    {...register('ug_percentage', { valueAsNumber: true })}
                                    error={errors.ug_percentage?.message}
                                    placeholder="Ex. 85.5"
                                />
                                <Input
                                    label="Year of Passing"
                                    type="number"
                                    {...register('ug_year_of_passing', { valueAsNumber: true })}
                                    error={errors.ug_year_of_passing?.message}
                                    placeholder="Ex. 2024"
                                />
                            </div>
                        </div>

                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 mt-10">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => navigate(isEditMode ? `/students/${id}` : '/students')}
                            disabled={loading}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            isLoading={loading}
                            icon={<Save className="w-4 h-4" />}
                        >
                            {isEditMode ? 'Update Student' : 'Save Student'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default StudentForm;
