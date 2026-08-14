import asyncio
from google import genai
from app.config import settings

async def main():
    client = genai.Client(api_key=settings.GEMINI_API_KEY)
    try:
        models = await client.aio.models.list()
        for m in models:
            print(m.name)
    except Exception as e:
        print(f"Error: {e}")

asyncio.run(main())
