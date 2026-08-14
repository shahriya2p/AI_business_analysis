from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.config import settings
import os

router = APIRouter(
    prefix="/settings",
    tags=["Settings"]
)

class SettingsResponse(BaseModel):
    gemini_api_key: str

class SettingsUpdate(BaseModel):
    gemini_api_key: str

def update_env(key: str, value: str):
    env_path = ".env"
    try:
        with open(env_path, "r") as f:
            lines = f.readlines()
    except FileNotFoundError:
        lines = []

    key_found = False
    with open(env_path, "w") as f:
        for line in lines:
            if line.startswith(f"{key}="):
                f.write(f"{key}={value}\n")
                key_found = True
            else:
                f.write(line)
        if not key_found:
            f.write(f"{key}={value}\n")

@router.get("", response_model=SettingsResponse)
async def get_settings():
    key = settings.GEMINI_API_KEY
    
    masked_key = ""
    if key and len(key) > 12 and not key.startswith("your_"):
        masked_key = f"{key[:8]}...{key[-4:]}"
    elif key:
        masked_key = "********"
    
    return {"gemini_api_key": masked_key}

@router.post("", response_model=SettingsResponse)
async def update_settings(update_data: SettingsUpdate):
    new_key = update_data.gemini_api_key
    
    # Do not save if it's the masked version sent back by the client
    if "..." not in new_key and new_key != "********":
        update_env("GEMINI_API_KEY", new_key)
        settings.GEMINI_API_KEY = new_key
        # Also update os.environ just in case other things read it
        os.environ["GEMINI_API_KEY"] = new_key
        
    key = settings.GEMINI_API_KEY
    masked_key = ""
    if key and len(key) > 12 and not key.startswith("your_"):
        masked_key = f"{key[:8]}...{key[-4:]}"
    elif key:
        masked_key = "********"
        
    return {"gemini_api_key": masked_key}
