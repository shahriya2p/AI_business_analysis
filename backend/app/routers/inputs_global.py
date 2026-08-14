from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app import schemas
from app.database import get_db
from app.services import input_service, audio_service

router = APIRouter(
    prefix="/inputs",
    tags=["inputs"]
)

@router.post("/{input_id}/transcribe", response_model=schemas.ClientInput)
async def transcribe_input(input_id: int, db: AsyncSession = Depends(get_db)):
    db_input = await input_service.get_input_by_id(db, input_id)
    if not db_input:
        raise HTTPException(status_code=404, detail="Input not found")
        
    if db_input.input_type != "audio":
        raise HTTPException(status_code=400, detail="Only audio files can be transcribed")
        
    db_input = await input_service.update_input(db, db_input, {"processing_status": "processing"})
    
    try:
        transcript = await audio_service.transcribe_audio(db_input.file_path)
        db_input = await input_service.update_input(
            db, db_input, 
            {"processing_status": "completed", "extracted_text": transcript}
        )
    except Exception as e:
        db_input = await input_service.update_input(db, db_input, {"processing_status": "failed"})
        raise HTTPException(status_code=500, detail=str(e))
        
    return db_input

@router.post("/{input_id}/analyze-image", response_model=schemas.ClientInput)
async def analyze_image_input(input_id: int, db: AsyncSession = Depends(get_db)):
    from app.services import image_service
    db_input = await input_service.get_input_by_id(db, input_id)
    if not db_input:
        raise HTTPException(status_code=404, detail="Input not found")
        
    if db_input.input_type != "image":
        raise HTTPException(status_code=400, detail="Only image files can be analyzed")
        
    db_input = await input_service.update_input(db, db_input, {"processing_status": "processing"})
    
    try:
        analysis = await image_service.analyze_image(db_input.file_path)
        db_input = await input_service.update_input(
            db, db_input, 
            {"processing_status": "completed", "extracted_text": analysis}
        )
    except Exception as e:
        db_input = await input_service.update_input(db, db_input, {"processing_status": "failed"})
        raise HTTPException(status_code=500, detail=str(e))
        
    return db_input

@router.delete("/{input_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_input_endpoint(input_id: int, db: AsyncSession = Depends(get_db)):
    db_input = await input_service.get_input_by_id(db, input_id)
    if not db_input:
        raise HTTPException(status_code=404, detail="Input not found")
        
    await input_service.delete_input(db, db_input)
    return None
