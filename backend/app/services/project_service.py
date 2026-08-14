from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List, Optional
from app import models, schemas

async def get_projects(db: AsyncSession, skip: int = 0, limit: int = 100) -> List[models.Project]:
    result = await db.execute(select(models.Project).offset(skip).limit(limit))
    return result.scalars().all()

async def get_project(db: AsyncSession, project_id: int) -> Optional[models.Project]:
    result = await db.execute(select(models.Project).where(models.Project.id == project_id))
    return result.scalar_one_or_none()

async def create_project(db: AsyncSession, project: schemas.ProjectCreate) -> models.Project:
    db_project = models.Project(**project.model_dump())
    db.add(db_project)
    await db.commit()
    await db.refresh(db_project)
    return db_project

async def update_project(db: AsyncSession, project_id: int, project_update: schemas.ProjectUpdate) -> Optional[models.Project]:
    db_project = await get_project(db, project_id)
    if db_project:
        update_data = project_update.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(db_project, key, value)
        await db.commit()
        await db.refresh(db_project)
    return db_project

async def delete_project(db: AsyncSession, project_id: int) -> bool:
    db_project = await get_project(db, project_id)
    if db_project:
        await db.delete(db_project)
        await db.commit()
        return True
    return False
