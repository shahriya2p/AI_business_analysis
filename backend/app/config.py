from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    DATABASE_URL: str
    GEMINI_API_KEY: str

    model_config = SettingsConfigDict(env_file=".env")

settings = Settings()

import json
import os

def get_prompt(key: str) -> str:
    path = os.path.join(os.path.dirname(__file__), "..", "prompts.json")
    try:
        with open(path, "r") as f:
            prompts = json.load(f)
        return prompts.get(key, "")
    except Exception:
        return ""
