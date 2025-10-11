# utils/config.py
from dotenv import load_dotenv
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

# Load .env file from project root
load_dotenv(dotenv_path=BASE_DIR / ".env")

HF_TOKEN = (os.getenv("HF_TOKEN") or "").strip()
HF_MODEL = (os.getenv("HF_MODEL") or "").strip()

# directory for Chroma (not used now, but kept for future)
CHROMA_DIR = str(BASE_DIR / "db" / "chroma")
