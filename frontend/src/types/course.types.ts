export interface Course {
    id: number;
    course_code: string;
    course_name: string;
    programme: string;
    semester: string;
    batch?: string;  // Optional for existing courses
    credits: number;
    course_type: 'Theory' | 'Lab' | 'Project' | 'Elective';
    max_internal_marks: number;
    max_external_marks: number;
    total_marks: number;
    is_archived: boolean;
    created_at: string;
}

export interface CourseCreate extends Omit<Course, 'id' | 'created_at'> { }

export interface QuestionMark {
    question_number: string;
    k_level: string;
    max_mark: number;
    obtained_mark: number;
}

export interface Marks {
    id: number;
    student_id: number;
    course_id: number;
    semester_number: string;
    internal_1: number;
    internal_2: number;
    internal_3: number;
    assignment: number;
    seminar: number;
    attendance: number;
    internal_marks: number;
    external_marks: number;
    total_marks: number;
    grade: string;
    grade_point: number;
    credit_points: number;
    exam_status: 'Pass' | 'Fail' | 'Arrear' | 'Absent';
    exam_month: string;
    attempt_number: number;
    created_at: string;
}

export interface MarksCreate {
    student_id: number;
    course_id: number;
    semester_number: string;
    internal_1: number;
    internal_2: number;
    internal_3: number;
    assignment: number;
    seminar: number;
    attendance: number;
    external_marks: number;
    exam_month: string;
    external_obe_data?: QuestionMark[];
}

export interface StudentMarksDetail extends Marks {
    course_code: string;
    course_name: string;
    credits: number;
    // OBE Optional fields for dashboard
    k_levels?: {
        k1: number;
        k2: number;
        k3: number;
        k4: number;
        k5: number;
    };
    external_obe_data?: QuestionMark[];
    co_attainment?: {
        co1: number;
        co2: number;
        co3: number;
    };
}
