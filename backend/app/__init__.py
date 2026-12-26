import os
from pathlib import Path

from flask import Flask, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_jwt_extended import JWTManager
from dotenv import load_dotenv
from sqlalchemy.engine import make_url

# Load the backend/.env file reliably, regardless of the terminal's working directory.
BACKEND_ENV = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(BACKEND_ENV)

db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()


def _database_uri():
    database_url = os.getenv("DATABASE_URL", "").strip()
    is_production = (
        os.getenv("RENDER", "").lower() == "true"
        or os.getenv("FLASK_ENV", "").lower() == "production"
    )

    # Never silently connect a deployed service to local MySQL.
    if not database_url:
        if is_production:
            raise RuntimeError(
                "DATABASE_URL is missing. Set it to the Aiven PostgreSQL "
                "connection URI in the Render backend environment variables."
            )
        return (
            "mysql+pymysql://root:password@127.0.0.1:3306/"
            "sundaram_bakery?charset=utf8mb4"
        )

    # Accept standard PostgreSQL URLs and explicitly select psycopg 3.
    if database_url.startswith("postgres://"):
        database_url = "postgresql://" + database_url[len("postgres://"):]
    try:
        parsed = make_url(database_url)
    except Exception as exc:
        raise RuntimeError(
            "DATABASE_URL is malformed. Check the Aiven hostname, numeric "
            "port, database name, and URL-encode special characters in the password."
        ) from exc

    if parsed.drivername in ("postgres", "postgresql"):
        parsed = parsed.set(drivername="postgresql+psycopg")

    if is_production and not parsed.drivername.startswith("postgresql"):
        raise RuntimeError(
            "Production DATABASE_URL must point to PostgreSQL; "
            "the configured URL currently selects a different database driver."
        )

    if parsed.drivername.startswith("postgresql") and not parsed.host:
        raise RuntimeError("PostgreSQL DATABASE_URL is missing its hostname.")

    return parsed.render_as_string(hide_password=False)


def create_app():
    app = Flask(__name__)

    app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "dev-only-change-me")
    app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY", "dev-only-change-me-too")
    app.config["SQLALCHEMY_DATABASE_URI"] = _database_uri()
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    app.config["DEBUG"] = os.getenv("FLASK_DEBUG", "0") == "1"
    app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024
    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = 60 * 60 * 8

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": os.getenv(
                    "FRONTEND_ORIGIN", "http://localhost:5173"
                )
            }
        },
    )

    from . import models
    from .routes import api

    app.register_blueprint(api, url_prefix="/api")

    @app.get("/api/health")
    def health():
        return jsonify({
            "status": "ok",
            "service": "sundaram-bakery-api",
        })

    return app
