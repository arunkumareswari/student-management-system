import { z } from 'zod';

export const studentSchema = z.object({
    // Personal Information
    full_name: z.string().min(2, 'Name must be at least 2 characters'),
    student_id: z.string()
        .regex(/^M\d{2}(MCA|DAS|CS)\d{2,}$/, 'Format: M<YY><PROG><SERIAL> (e.g., M24DAS01)')
        .toUpperCase(),
    date_of_birth: z.string().refine((date) => new Date(date).toString() !== 'Invalid Date', {
        message: 'Valid date is required',
    }),
    gender: z.enum(['Male', 'Female', 'Other'], {
        errorMap: () => ({ message: 'Please select a gender' }),
    }),
    blood_group: z.string().optional(),
    hostel_or_dayscholar: z.enum(['Hostel', 'Day Scholar'], {
        errorMap: () => ({ message: 'Please select residence type' }),
    }),

    // Contact Information
    personal_email: z.string().email('Invalid email address'),
    university_email: z.string().email('Invalid email address').optional().or(z.literal('')),
    mobile_number: z.string().regex(/^\d{10}$/, 'Mobile number must be 10 digits'),
    alternate_number: z.string().regex(/^\d{10}$/, 'Mobile number must be 10 digits').optional().or(z.literal('')),
    current_address: z.string().min(10, 'Address must be at least 10 characters'),
    permanent_address: z.string().min(10, 'Address must be at least 10 characters'),
    parent_name: z.string().min(2, 'Parent name is required'),
    parent_contact: z.string().regex(/^\d{10}$/, 'Mobile number must be 10 digits'),

    // Academic Information
    programme: z.enum(['MCA', 'MSc Data Science', 'MSc Computer Science'], {
        errorMap: () => ({ message: 'Please select a programme' }),
    }),
    year_of_study: z.enum(['1st Year', '2nd Year'], {
        errorMap: () => ({ message: 'Please select year of study' }),
    }),
    batch: z.string().regex(/^\d{4}-\d{4}$/, 'Batch must be in format YYYY-YYYY'),
    admission_date: z.string().refine((date) => new Date(date).toString() !== 'Invalid Date', {
        message: 'Valid admission date is required',
    }),
    current_semester: z.enum(['1', '2', '3', '4'], {
        errorMap: () => ({ message: 'Please select current semester' }),
    }),
    status: z.enum(['Active', 'Inactive', 'Graduated', 'Discontinued']).optional(),

    // Undergraduate Background
    ug_degree: z.string().min(2, 'UG Degree is required'),
    ug_specialization: z.string().optional(),
    ug_university: z.string().min(2, 'UG University is required').optional(),
    ug_percentage: z.number().min(0).max(100).optional(),
    ug_year_of_passing: z.number().min(2000).max(new Date().getFullYear()).optional(),
});

export type StudentFormData = z.infer<typeof studentSchema>;
