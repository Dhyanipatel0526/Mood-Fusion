from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "Mood Fusion API"
    JWT_SECRET: str = "change_this"
    JWT_EXPIRE_MINUTES: int = 60 * 24 * 3
    DATABASE_URL: str = "sqlite:///./mood_fusion.db"
    CORS_ORIGINS: str = "http://localhost:5173"

    class Config:
        env_file = ".env"

settings = Settings()
