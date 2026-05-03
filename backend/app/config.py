import os
from dotenv import load_dotenv
from urllib.parse import urlsplit, urlunsplit

load_dotenv()

def _ensure_db_in_mongo_uri(uri: str | None, db_name: str | None) -> str | None:
    if not uri or not db_name:
        return uri
    parsed = urlsplit(uri)
    # If path is empty or "/", no default DB is selected in the URI.
    if parsed.path in ("", "/"):
        parsed = parsed._replace(path=f"/{db_name}")
        return urlunsplit(parsed)
    return uri

class Config:
    MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "workify")
    MONGO_URI = _ensure_db_in_mongo_uri(os.getenv("MONGO_URI"), MONGO_DB_NAME)
    SECRET_KEY = os.getenv("SECRET_KEY") or "super-secret-key"
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY") or SECRET_KEY
    JWT_ACCESS_TOKEN_EXPIRES = False  # for dev: no expiry, but set to timedelta in prod
    ADMIN_REGISTRATION_CODE = os.getenv("ADMIN_REGISTRATION_CODE")

