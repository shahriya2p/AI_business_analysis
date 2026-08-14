from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional

from app import schemas
from app.database import get_db
from app.services import poc_service

router = APIRouter(prefix="/poc/orders", tags=["POC Orders"])

class ExtractRequest(schemas.BaseModel):
    message: str

@router.post("/extract", response_model=schemas.ExtractedOrder)
async def extract_order_from_text(req: ExtractRequest):
    return await poc_service.extract_order(req.message)

@router.post("", response_model=schemas.POCOrder)
async def create_order(order: schemas.POCOrderCreate, db: AsyncSession = Depends(get_db)):
    return await poc_service.create_poc_order(db, order)

@router.get("", response_model=List[schemas.POCOrder])
async def list_orders(project_id: Optional[int] = None, db: AsyncSession = Depends(get_db)):
    return await poc_service.get_poc_orders(db, project_id)

@router.put("/{order_id}", response_model=schemas.POCOrder)
async def update_order(order_id: int, order_update: schemas.POCOrderUpdate, db: AsyncSession = Depends(get_db)):
    updated_order = await poc_service.update_poc_order(db, order_id, order_update)
    if not updated_order:
        raise HTTPException(status_code=404, detail="POC Order not found")
    return updated_order
