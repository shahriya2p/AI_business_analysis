import os
import logging
from google import genai
from app.config import settings, get_prompt
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app import models, schemas
from app.services import input_service

logger = logging.getLogger(__name__)

async def analyze_project_inputs(db: AsyncSession, project_id: int) -> models.BusinessAnalysis:
    api_key = settings.GEMINI_API_KEY
    if not api_key or api_key == "your_gemini_api_key_here":
        raise HTTPException(status_code=500, detail="Gemini API key not configured")
        
    client = genai.Client(api_key=api_key)
    
    inputs = await input_service.get_inputs_by_project(db, project_id)
    valid_inputs = [i for i in inputs if i.processing_status == "completed" and i.extracted_text]
    
    if not valid_inputs:
        raise HTTPException(status_code=400, detail="No processed inputs found with usable text for this project.")
        
    context = ""
    for idx, inp in enumerate(valid_inputs, start=1):
        context += f"--- INPUT {idx}: {inp.file_name} ({inp.input_type}) ---\n"
        context += f"{inp.extracted_text}\n\n"
        
    prompt = get_prompt("discovery")
    
    try:
        response = await client.aio.models.generate_content(
            model="gemini-3.6-flash",
            contents=[
                {"role": "user", "parts": [{"text": prompt + f"\n\nHere are the inputs:\n\n{context}"}]}
            ]
        )
        
        if not response.text:
            raise Exception("No parsed data returned from Gemini")
            
        db_analysis = models.BusinessAnalysis(
            project_id=project_id,
            raw_markdown=response.text
        )
        db.add(db_analysis)
        await db.commit()
        await db.refresh(db_analysis)
        
        return db_analysis
        
    except Exception as e:
        logger.error(f"Discovery analysis failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

async def get_latest_analysis(db: AsyncSession, project_id: int) -> models.BusinessAnalysis | None:
    result = await db.execute(
        select(models.BusinessAnalysis)
        .where(models.BusinessAnalysis.project_id == project_id)
        .order_by(models.BusinessAnalysis.created_at.desc())
        .limit(1)
    )
    return result.scalar_one_or_none()
