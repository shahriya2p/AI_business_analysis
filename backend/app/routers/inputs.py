from fastapi import APIRouter, Depends, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app import schemas
from app.database import get_db
from app.services import file_service, input_service

router = APIRouter(
    prefix="/projects/{project_id}/inputs",
    tags=["inputs"]
)

@router.post("", response_model=schemas.ClientInput)
async def upload_input(
    project_id: int, 
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db)
):
    file_metadata = await file_service.save_upload_file(file, project_id)
    input_create = schemas.ClientInputCreate(project_id=project_id, **file_metadata)
    return await input_service.create_client_input(db, input_create)

@router.get("", response_model=List[schemas.ClientInput])
async def get_inputs(project_id: int, db: AsyncSession = Depends(get_db)):
    return await input_service.get_inputs_by_project(db, project_id)
