export interface Student {
    id: number;
    student_id: string;
    qr_code_hash: string;
    full_name: string;
    date_of_birth: string;
    gender: 'Male' | 'Female' | 'Other';
    blood_group?: string;
    hostel_or_dayscholar: 'Hostel' | 'Day Scholar';
    profile_photo_url?: string;

    // Contact
    personal_email: string;
    university_email?: string;
    mobile_number: string;
    alternate_number?: string;
    current_address: string;
    permanent_address: string;
    parent_name: string;
    parent_contact: string;

    // Academic
    programme: 'MCA' | 'MSc Data Science' | 'MSc Computer Science';
    department: string;
    year_of_study: '1st Year' | '2nd Year';
    batch: string;
    admission_date: string;
    current_semester: '1' | '2' | '3' | '4';
    cgpa: number | null;

    // UG Background
    ug_degree?: string;
    ug_specialization?: string;
    ug_university?: string;
    ug_percentage?: number;
    ug_year_of_passing?: number;

    // System
    status: 'Active' | 'Inactive' | 'Graduated' | 'Discontinued';
    created_at: string;
    updated_at: string;
}

export interface StudentCreate extends Omit<Student, 'id' | 'qr_code_hash' | 'department' | 'cgpa' | 'status' | 'created_at' | 'updated_at'> { }

export interface StudentUpdate extends Partial<StudentCreate> { }

export interface StudentListResponse {
    total: number;
    page: number;
    limit: number;
    students: Student[];
}

export interface StudentFilters {
    programme?: string;
    year?: string;
    batch?: string;
    status?: string;
    hostel?: string;
    search?: string;
    page?: number;
    limit?: number;
}

export interface QRScanResult {
    student_id: string;
    full_name: string;
    programme: string;
    year_of_study: string;
    mobile_number: string;
    hostel_or_dayscholar: string;
    profile_photo_url?: string;
    status: string;
}
