import api from './api';
import { Course, CourseCreate } from '@/types/course.types';

export const courseService = {
    // Get all courses
    getCourses: async (programme?: string, semester?: string): Promise<Course[]> => {
        const params = new URLSearchParams();
        if (programme) params.append('programme', programme);
        if (semester) params.append('semester', semester);

        const queryString = params.toString();
        const url = queryString ? `/courses?${queryString}` : '/courses';

        const response = await api.get<Course[]>(url);
        return response.data;
    },

    // Get courses for programme & semester
    getCoursesByProgrammeSemester: async (
        programme: string,
        semester: string
    ): Promise<Course[]> => {
        const response = await api.get<Course[]>(
            `/courses/programme/${programme}/semester/${semester}`
        );
        return response.data;
    },

    // Get course by ID
    getCourse: async (id: number): Promise<Course> => {
        const response = await api.get<Course>(`/courses/${id}`);
        return response.data;
    },

    // Create course
    createCourse: async (data: CourseCreate): Promise<Course> => {
        const response = await api.post<Course>('/courses', data);
        return response.data;
    },

    // Update course
    updateCourse: async (id: number, data: Partial<CourseCreate>): Promise<Course> => {
        const response = await api.put<Course>(`/courses/${id}`, data);
        return response.data;
    },

    // Delete course
    deleteCourse: async (id: number): Promise<void> => {
        await api.delete(`/courses/${id}`);
    },
};
