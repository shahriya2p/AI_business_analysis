import os
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from app import models, schemas

async def create_client_input(db: AsyncSession, input_data: schemas.ClientInputCreate) -> models.ClientInput:
    db_input = models.ClientInput(**input_data.model_dump())
    db.add(db_input)
    await db.commit()
    await db.refresh(db_input)
    return db_input

async def get_inputs_by_project(db: AsyncSession, project_id: int) -> List[models.ClientInput]:
    result = await db.execute(select(models.ClientInput).where(models.ClientInput.project_id == project_id))
    return result.scalars().all()

async def get_input_by_id(db: AsyncSession, input_id: int) -> models.ClientInput | None:
    result = await db.execute(select(models.ClientInput).where(models.ClientInput.id == input_id))
    return result.scalar_one_or_none()

async def update_input(db: AsyncSession, db_input: models.ClientInput, update_data: dict) -> models.ClientInput:
    for key, value in update_data.items():
        setattr(db_input, key, value)
    await db.commit()
    await db.refresh(db_input)
    return db_input

async def delete_input(db: AsyncSession, db_input: models.ClientInput) -> None:
    if db_input.file_path and os.path.exists(db_input.file_path):
        try:
            os.remove(db_input.file_path)
        except OSError:
            pass # File might be in use or already deleted
    
    await db.delete(db_input)
    await db.commit()
