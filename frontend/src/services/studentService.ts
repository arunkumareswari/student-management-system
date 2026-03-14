import api from './api';
import {
    Student,
    StudentCreate,
    StudentUpdate,
    StudentListResponse,
    StudentFilters,
} from '@/types/student.types';

export const studentService = {
    // Get students with filters
    getStudents: async (filters?: StudentFilters): Promise<StudentListResponse> => {
        const params = new URLSearchParams();
        if (filters) {
            Object.entries(filters).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    params.append(key, value.toString());
                }
            });
        }
        const response = await api.get<StudentListResponse>(`/students?${params}`);
        return response.data;
    },

    // Get student by ID
    getStudent: async (id: number): Promise<Student> => {
        const response = await api.get<Student>(`/students/${id}`);
        return response.data;
    },

    // Get student by student ID
    getStudentByStudentId: async (studentId: string): Promise<Student> => {
        const response = await api.get<Student>(`/students/sid/${studentId}`);
        return response.data;
    },

    // Create student
    createStudent: async (data: StudentCreate): Promise<Student> => {
        const response = await api.post<Student>('/students', data);
        return response.data;
    },

    // Update student
    updateStudent: async (id: number, data: StudentUpdate): Promise<Student> => {
        const response = await api.put<Student>(`/students/${id}`, data);
        return response.data;
    },

    // Delete student
    deleteStudent: async (id: number): Promise<void> => {
        await api.delete(`/students/${id}`);
    },

    // Update status
    updateStatus: async (id: number, status: string): Promise<Student> => {
        const response = await api.patch<Student>(
            `/students/${id}/status?new_status=${status}`
        );
        return response.data;
    },

    // Upload photo
    uploadPhoto: async (id: number, file: File): Promise<Student> => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await api.post<Student>(`/students/${id}/photo`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // Get stats
    getStats: async (batch?: string): Promise<any> => {
        const url = batch ? `/students/stats/summary?batch=${batch}` : '/students/stats/summary';
        const response = await api.get(url);
        return response.data;
    },
};
