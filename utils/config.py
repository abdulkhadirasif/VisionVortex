import os
from dotenv import load_dotenv

# Load .env file
load_dotenv()

# Read environment variables
MODEL_SOURCE = os.getenv("MODEL_SOURCE", "ollama").lower()
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "deepseek-r1:1.5b")
HF_MODEL = os.getenv("HF_MODEL", "")
HF_TOKEN = os.getenv("HF_TOKEN", "")

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(BASE_DIR, "data", "zenSkillSphere_Sample_Data.xlsx")

SAVE_TO_FILE = True
