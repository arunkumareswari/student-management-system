import qrcode
import uuid
from io import BytesIO
from PIL import Image

def generate_qr_hash() -> str:
    """Generate unique hash for QR code"""
    return str(uuid.uuid4())

def generate_qr_image(data: str) -> BytesIO:
    """Generate QR code image"""
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(data)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    
    # Save to BytesIO
    img_io = BytesIO()
    img.save(img_io, 'PNG')
    img_io.seek(0)
    
    return img_io

def save_qr_image(qr_hash: str, save_path: str) -> str:
    """Save QR code image to file"""
    img_io = generate_qr_image(qr_hash)
    
    file_path = f"{save_path}/{qr_hash}.png"
    with open(file_path, 'wb') as f:
        f.write(img_io.getvalue())
    
    return file_path
