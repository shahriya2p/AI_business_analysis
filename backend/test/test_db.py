import asyncio
import sys
import os

# Add the parent directory to sys.path so that 'app' module can be found
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.database import engine, Base
from app import models

async def test_connection():
    print("Testing connection to the database...")
    try:
        # Create all tables (in a real app, use Alembic migrations)
        async with engine.begin() as conn:
            print("Creating tables...")
            await conn.run_sync(Base.metadata.create_all)
            print("Tables created successfully.")
            
        async with engine.connect() as conn:
            result = await conn.execute(text("SELECT VERSION()"))
            version = result.scalar()
            print(f"Successfully connected to MySQL! Version: {version}")
            
    except Exception as e:
        print(f"Failed to connect to the database. Error: {e}")
    finally:
        await engine.dispose()

if __name__ == "__main__":
    asyncio.run(test_connection())
