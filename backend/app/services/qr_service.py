# QR service - Business logic for QR code operations
from app.utils.qr_generator import generate_qr_hash, save_qr_image
from app.config import settings
import os

class QRService:
    @staticmethod
    def generate_student_qr(student_id: str) -> str:
        """
        Generate unique QR code for student and save to disk
        
        Args:
            student_id: Student ID string (e.g. MCA12345)
            
        Returns:
            qr_hash: Unique hash for the QR code
        """
        # Generate unique hash
        qr_hash = generate_qr_hash()
        
        # Create QR code data payload
        qr_data = f"{student_id}:{qr_hash}"
        
        # Ensure uploads/qr directory exists
        qr_dir = os.path.join(settings.UPLOAD_DIR, "qr_codes")
        os.makedirs(qr_dir, exist_ok=True)
        
        # Save QR image
        save_qr_image(qr_data, qr_dir)
        
        return qr_hash
    
    @staticmethod
    def get_qr_path(qr_hash: str) -> str:
        """Get file path for QR code image"""
        return f"/uploads/profiles/qr_codes/{qr_hash}.png"
