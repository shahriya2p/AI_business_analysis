from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app import schemas
from app.database import get_db
from app.services import project_service

router = APIRouter(
    prefix="/projects",
    tags=["projects"]
)

@router.post("", response_model=schemas.Project, status_code=status.HTTP_201_CREATED)
async def create_project(project: schemas.ProjectCreate, db: AsyncSession = Depends(get_db)):
    return await project_service.create_project(db, project)

@router.get("", response_model=List[schemas.Project])
async def read_projects(skip: int = 0, limit: int = 100, db: AsyncSession = Depends(get_db)):
    return await project_service.get_projects(db, skip=skip, limit=limit)

@router.get("/{project_id}", response_model=schemas.Project)
async def read_project(project_id: int, db: AsyncSession = Depends(get_db)):
    project = await project_service.get_project(db, project_id)
    if project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@router.put("/{project_id}", response_model=schemas.Project)
async def update_project(project_id: int, project_update: schemas.ProjectUpdate, db: AsyncSession = Depends(get_db)):
    project = await project_service.update_project(db, project_id, project_update)
    if project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_project(project_id: int, db: AsyncSession = Depends(get_db)):
    success = await project_service.delete_project(db, project_id)
    if not success:
        raise HTTPException(status_code=404, detail="Project not found")

@router.post("/{project_id}/analyze", response_model=schemas.BusinessAnalysis)
async def analyze_project(project_id: int, db: AsyncSession = Depends(get_db)):
    from app.services import discovery_service
    # Verify project exists
    project = await project_service.get_project(db, project_id)
    if project is None:
        raise HTTPException(status_code=404, detail="Project not found")
        
    return await discovery_service.analyze_project_inputs(db, project_id)

@router.get("/{project_id}/analysis", response_model=schemas.BusinessAnalysis)
async def get_project_analysis(project_id: int, db: AsyncSession = Depends(get_db)):
    from app.services import discovery_service
    from fastapi import Response
    analysis = await discovery_service.get_latest_analysis(db, project_id)
    if analysis is None:
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    return analysis

@router.post("/{project_id}/solution", response_model=schemas.SolutionDesign)
async def generate_solution(project_id: int, db: AsyncSession = Depends(get_db)):
    from app.services import solution_service
    project = await project_service.get_project(db, project_id)
    if project is None:
        raise HTTPException(status_code=404, detail="Project not found")
        
    return await solution_service.generate_solution_design(db, project_id)

@router.get("/{project_id}/solution", response_model=schemas.SolutionDesign)
async def get_project_solution(project_id: int, db: AsyncSession = Depends(get_db)):
    from app.services import solution_service
    from fastapi import Response
    solution = await solution_service.get_latest_solution(db, project_id)
    if solution is None:
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    return solution
