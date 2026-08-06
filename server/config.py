"""
TaskFlow — Flask Application Configuration
Reads settings from environment variables (.env file).
"""

import os
from datetime import timedelta
from dotenv import load_dotenv

# Load .env file from the server directory
load_dotenv()


class Config:
    """Base configuration shared across all environments."""

    # Flask core
    SECRET_KEY = os.getenv("SECRET_KEY", "fallback-secret-key")
    DEBUG = False
    TESTING = False

    # Database Connection Configuration
    DB_HOST = os.getenv("DB_HOST", "localhost")
    DB_PORT = os.getenv("DB_PORT", "3306")
    DB_USER = os.getenv("DB_USER", "root")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "0910")
    DB_NAME = os.getenv("DB_NAME", "taskflow_db")

    raw_db_url = os.getenv("DATABASE_URL")
    if raw_db_url:
        if raw_db_url.startswith("mysql://"):
            SQLALCHEMY_DATABASE_URI = raw_db_url.replace("mysql://", "mysql+pymysql://", 1)
        elif raw_db_url.startswith("postgres://"):
            SQLALCHEMY_DATABASE_URI = raw_db_url.replace("postgres://", "postgresql://", 1)
        else:
            SQLALCHEMY_DATABASE_URI = raw_db_url
    elif os.getenv("USE_SQLITE", "").lower() == "true":
        SQLALCHEMY_DATABASE_URI = "sqlite:///taskflow.db"
    else:
        SQLALCHEMY_DATABASE_URI = f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

    SQLALCHEMY_TRACK_MODIFICATIONS = False  # Suppress SQLAlchemy event warning

    # JWT settings
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "fallback-jwt-secret")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(
        hours=int(os.getenv("JWT_ACCESS_TOKEN_EXPIRES_HOURS", "24"))
    )
    JWT_TOKEN_LOCATION = ["headers"]
    JWT_HEADER_NAME = "Authorization"
    JWT_HEADER_TYPE = "Bearer"

    # CORS — allowed React dev server origin
    FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")


class DevelopmentConfig(Config):
    """Development environment — verbose debug mode."""
    DEBUG = True


class ProductionConfig(Config):
    """Production environment — strict & secure."""
    DEBUG = False
    SQLALCHEMY_ECHO = False  # Don't log every SQL query


class TestingConfig(Config):
    """Testing environment — in-memory SQLite."""
    DEBUG = True
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    JWT_SECRET_KEY = "test-secret-key-12345"


# Map string names to config classes
config_map = {
    "development": DevelopmentConfig,
    "production": ProductionConfig,
    "testing": TestingConfig,
    "default": DevelopmentConfig,
}


def get_config():
    """Return the correct config class based on FLASK_ENV."""
    env = os.getenv("FLASK_ENV", "development")
    return config_map.get(env, DevelopmentConfig)
