"""Application configuration using Pydantic Settings."""
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # Application
    app_env: str = "development"
    app_secret_key: str = "change-me-in-production"
    app_name: str = "Farm to Grocer"
    frontend_url: str = "http://localhost:5173"
    
    # Database
    database_url: str = "sqlite:///./farm_to_grocer.db"
    
    # JWT
    jwt_secret_key: str = "change-me-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expiration_hours: int = 24
    
    # Stripe
    stripe_secret_key: str = ""
    stripe_public_key: str = ""
    stripe_webhook_secret: str = ""
    platform_fee_percent: float = 5.0
    
    # Resend
    resend_api_key: str = ""
    from_email: str = "orders@example.com"
    
    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()


settings = get_settings()
