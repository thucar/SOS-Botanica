import os
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./backend/database.db")

engine = create_async_engine(DATABASE_URL, echo=False)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False
)

class Base(DeclarativeBase):
    pass

async def init_db():
    async with engine.begin() as conn:
        # In a real production app, we'd use Alembic migrations.
        # For this phase, we'll just create tables.
        from .models import Base as ModelsBase
        await conn.run_sync(ModelsBase.metadata.create_all)

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
