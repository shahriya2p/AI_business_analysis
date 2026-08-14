import os
import logging
from google import genai
from app.config import settings, get_prompt
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app import models, schemas
from app.services import discovery_service

logger = logging.getLogger(__name__)

async def generate_solution_design(db: AsyncSession, project_id: int) -> models.SolutionDesign:
    api_key = settings.GEMINI_API_KEY
    if not api_key or api_key == "your_gemini_api_key_here":
        raise HTTPException(status_code=500, detail="Gemini API key not configured")
        
    client = genai.Client(api_key=api_key)
    
    # Get the latest business analysis
    analysis = await discovery_service.get_latest_analysis(db, project_id)
    
    if not analysis:
        raise HTTPException(status_code=400, detail="No business analysis found for this project. Please generate one first.")
        
    # Build context from the business analysis
    # Since we are storing everything as raw_markdown now, we just pass the analysis raw markdown as context
    context = analysis.raw_markdown if analysis.raw_markdown else "No analysis available"
        
    prompt = get_prompt("solution")
    
    try:
        response = await client.aio.models.generate_content(
            model="gemini-3.6-flash",
            contents=[
                {"role": "user", "parts": [{"text": prompt + f"\n\nContext:\n\n{context}"}]}
            ]
        )
        
        if not response.text:
            raise Exception("No parsed data returned from Gemini")
            
        db_solution = models.SolutionDesign(
            project_id=project_id,
            raw_markdown=response.text
        )
        db.add(db_solution)
        await db.commit()
        await db.refresh(db_solution)
        
        return db_solution
        
    except Exception as e:
        logger.error(f"Solution Design generation failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Solution Design failed: {str(e)}")

async def get_latest_solution(db: AsyncSession, project_id: int) -> models.SolutionDesign | None:
    result = await db.execute(
        select(models.SolutionDesign)
        .where(models.SolutionDesign.project_id == project_id)
        .order_by(models.SolutionDesign.created_at.desc())
        .limit(1)
    )
    return result.scalar_one_or_none()
