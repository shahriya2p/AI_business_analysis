import os
import logging
from google import genai
from app.config import settings, get_prompt
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app import models, schemas

logger = logging.getLogger(__name__)

async def extract_order(message: str) -> schemas.ExtractedOrder:
    api_key = settings.GEMINI_API_KEY
    if not api_key or api_key == "your_gemini_api_key_here":
        raise HTTPException(status_code=500, detail="Gemini API key not configured")
        
    client = genai.Client(api_key=api_key)
    
    prompt = get_prompt("poc")
    
    try:
        response = await client.aio.models.generate_content(
            model="gemini-3.6-flash",
            contents=[
                {"role": "user", "parts": [{"text": prompt + f"\n\nMessage:\n{message}"}]}
            ],
            config={
                "response_mime_type": "application/json",
                "response_schema": schemas.ExtractedOrder
            }
        )
        
        if not response.text:
            raise Exception("No parsed data returned from Gemini")
            
        extracted_data = schemas.ExtractedOrder.model_validate_json(response.text)
        return extracted_data
        
    except Exception as e:
        logger.error(f"Order extraction failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Order extraction failed: {str(e)}")

async def create_poc_order(db: AsyncSession, order_in: schemas.POCOrderCreate) -> models.POCOrder:
    db_order = models.POCOrder(**order_in.model_dump())
    db.add(db_order)
    await db.commit()
    await db.refresh(db_order)
    return db_order

async def get_poc_orders(db: AsyncSession, project_id: int = None) -> list[models.POCOrder]:
    query = select(models.POCOrder)
    if project_id:
        query = query.where(models.POCOrder.project_id == project_id)
    query = query.order_by(models.POCOrder.created_at.desc())
    
    result = await db.execute(query)
    return list(result.scalars().all())

async def update_poc_order(db: AsyncSession, order_id: int, update_in: schemas.POCOrderUpdate) -> models.POCOrder | None:
    order = await db.get(models.POCOrder, order_id)
    if not order:
        return None
        
    update_data = update_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(order, field, value)
        
    await db.commit()
    await db.refresh(order)
    return order
