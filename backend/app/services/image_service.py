import os
from google import genai
from app.config import settings, get_prompt
from fastapi import HTTPException

async def analyze_image(file_path: str) -> str:
    api_key = settings.GEMINI_API_KEY
    if not api_key or api_key == "your_gemini_api_key_here":
        raise HTTPException(status_code=500, detail="Gemini API key not configured")
        
    client = genai.Client(api_key=api_key)
    
    try:
        
        prompt = get_prompt("image")
        
        uploaded_file = await client.aio.files.upload(file=file_path)
        response = await client.aio.models.generate_content(
            model="gemini-3.6-flash",
            contents=[uploaded_file, prompt]
        )
        return response.text
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image analysis failed: {str(e)}")
