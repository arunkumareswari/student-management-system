import api from './api';
import { QRScanResult } from '@/types/student.types';

export const qrService = {
    // Scan QR (public endpoint - no auth)
    scanQR: async (qrHash: string): Promise<QRScanResult> => {
        const response = await api.get<QRScanResult>(`/qr/scan/${qrHash}`);
        return response.data;
    },

    // Verify QR
    verifyQR: async (qrHash: string): Promise<{ valid: boolean; message: string; student_id?: string }> => {
        const response = await api.get(`/qr/verify/${qrHash}`);
        return response.data;
    },

    // Download QR (authenticated)
    downloadQR: (studentId: string): string => {
        return `${import.meta.env.VITE_API_BASE_URL}/qr/download/${studentId}`;
    },

    // Get QR Image URL
    getQRImageUrl: (studentId: string): string => {
        return `${import.meta.env.VITE_API_BASE_URL}/qr/image/${studentId}`;
    },
};
