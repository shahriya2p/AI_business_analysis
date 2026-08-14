import asyncio
from google import genai
from pydantic import BaseModel

class Person(BaseModel):
    name: str
    age: int

async def main():
    client = genai.Client(api_key="FAKE")
    try:
        response = await client.aio.models.generate_content(
            model="gemini-1.5-flash",
            contents="Who was the first president of the USA?",
            config={
                "response_mime_type": "application/json",
                "response_schema": Person,
            },
        )
        print(response.text)
    except Exception as e:
        print(e)

asyncio.run(main())
