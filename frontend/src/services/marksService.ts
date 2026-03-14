import api from './api';
import { Marks, MarksCreate, StudentMarksDetail } from '@/types/course.types';

export const marksService = {
    // Create marks entry
    createMarks: async (data: MarksCreate): Promise<Marks> => {
        const response = await api.post<Marks>('/marks', data);
        return response.data;
    },

    // Get marks for student in a semester
    getStudentSemesterMarks: async (
        studentId: number,
        semester?: string
    ): Promise<StudentMarksDetail[]> => {
        const response = await api.get<StudentMarksDetail[]>(
            `/marks/student/${studentId}`,
            { params: semester ? { semester } : {} }
        );
        return response.data;
    },

    // Update marks
    updateMarks: async (
        id: number,
        data: Partial<MarksCreate>
    ): Promise<Marks> => {
        const response = await api.put<Marks>(`/marks/${id}`, data);
        return response.data;
    },

    // Delete marks
    deleteMarks: async (id: number): Promise<void> => {
        await api.delete(`/marks/${id}`);
    },

    // Calculate SGPA
    calculateSGPA: async (studentId: number, semester: string): Promise<number> => {
        const response = await api.post<{ sgpa: number }>(
            `/marks/calculate-sgpa/${studentId}/${semester}`
        );
        return response.data.sgpa;
    },

    // Calculate CGPA
    calculateCGPA: async (studentId: number): Promise<number> => {
        const response = await api.post<{ cgpa: number }>(
            `/marks/calculate-cgpa/${studentId}`
        );
        return response.data.cgpa;
    },
};
