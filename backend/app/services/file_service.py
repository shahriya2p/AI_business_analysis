import os
from fastapi import UploadFile, HTTPException
from app.services.document_service import extract_text

UPLOAD_DIR = "uploads"
MAX_FILE_SIZE = 20 * 1024 * 1024 # 20MB

ALLOWED_MIME_TYPES = {
    "text/plain",
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/png",
    "image/jpeg",
    "image/jpg",
    "audio/mpeg",
    "audio/wav",
    "audio/x-m4a",
    "audio/mp4"
}

async def save_upload_file(upload_file: UploadFile, project_id: int) -> dict:
    if upload_file.content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {upload_file.content_type}")
    
    content = await upload_file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large. Max size is 20MB.")
        
    project_dir = os.path.join(UPLOAD_DIR, str(project_id))
    os.makedirs(project_dir, exist_ok=True)
    
    safe_filename = os.path.basename(upload_file.filename)
    file_path = os.path.join(project_dir, safe_filename)
    
    with open(file_path, "wb") as f:
        f.write(content)
        
    extracted_text = extract_text(file_path, upload_file.content_type)
    
    input_type = "document"
    if "image" in upload_file.content_type:
        input_type = "image"
    elif "audio" in upload_file.content_type:
        input_type = "audio"
        
    return {
        "file_name": safe_filename,
        "file_path": file_path,
        "mime_type": upload_file.content_type,
        "extracted_text": extracted_text,
        "input_type": input_type,
        "processing_status": "completed" if extracted_text else "pending"
    }
