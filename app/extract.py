"""
SkillSphere - Employee Feedback Analyzer
----------------------------------------
This script:
- Reads employee feedback and performance data from `zenSkillSphere_Sample_Data.xlsx`
- Combines multiple feedback sources (Manager, Self, Peers, Goals, KRAs)
- Calls a Hugging Face inference model to extract:
  - Technical / Behavioral / Domain strengths
  - Technical / Behavioral / Domain gaps
  - Summary and next steps
"""

import json
from pathlib import Path
from typing import Any, Dict
import pandas as pd
from huggingface_hub import InferenceClient
from utils.config import HF_TOKEN, HF_MODEL
import json
import re
from typing import Any, Dict


# ==========================================
# PATHS
# ==========================================
BASE = Path(__file__).resolve().parent.parent
DATA_XLSX = BASE / "data" / "zenSkillSphere_Sample_Data.xlsx"


# ==========================================
# DATA LOADING
# ==========================================
def load_data() -> pd.DataFrame:
    """Load the Excel file """
    if not DATA_XLSX.exists():
        raise FileNotFoundError(f"Excel file not found: {DATA_XLSX}")

    df = pd.read_excel(DATA_XLSX, sheet_name="Sheet1")

    required_cols = [
        "Emp Number",
        "Emp Name",
        "Band",
        "Performance Review Text (Manager)",
        "Performance Review Text (Self)",
        "Achieved Goals",
        "KRAs",
    ]
    for col in required_cols:
        if col not in df.columns:
            raise ValueError(f"Missing required column in Excel: '{col}'")

    return df


# ==========================================
# PROMPT GENERATION
# ==========================================
PROMPT_TEMPLATE = """
You are an AI performance coach. Based on the employee feedback below,
analyze and return the results as **valid JSON only**, with this exact structure:

{{
  "strengths": {{
    "technical": ["..."],
    "behavioral": ["..."],
    "domain": ["..."]
  }},
  "gaps": {{
    "technical": ["..."],
    "behavioral": ["..."],
    "domain": ["..."]
  }},
  "summary": "Concise performance summary in 3-4 lines.",
  "next_steps": ["Practical, short-term development actions for growth"]
}}

Context:
Employee: {name}
Role/Band: {role}

Feedback (Manager, Self, Peer, Goals, KRAs):
{feedback}
"""



def build_prompt(emp_row: pd.Series) -> str:
    """Combine multiple feedback sources into one coherent text block."""
    feedback_parts = [
        emp_row.get("Performance Review Text (Manager)", ""),
        emp_row.get("Performance Review Text (Self)", ""),
        emp_row.get("Achieved Goals", ""),
        emp_row.get("KRAs", ""),
    ]
    feedback_combined = "\n".join([str(f).strip() for f in feedback_parts if pd.notna(f) and str(f).strip()])

    return PROMPT_TEMPLATE.format(
        name=emp_row.get("Emp Name", "Unknown"),
        role=emp_row.get("Band", "Unknown"),
        feedback=feedback_combined or "No feedback provided."
    )


# ==========================================
# HUGGING FACE INFERENCE
# ==========================================
def call_hf_inference(prompt: str) -> str:
    """Call the Hugging Face Zephyr model using conversational API."""
    if not HF_MODEL:
        raise RuntimeError("HF_MODEL not set in .env file.")
    if not HF_TOKEN:
        raise RuntimeError("HF_TOKEN not set in .env file.")

    from huggingface_hub import InferenceClient
    client = InferenceClient(model=HF_MODEL, token=HF_TOKEN)

    # Define messages for conversational model
    messages = [
        {
            "role": "system",
            "content": (
                "You are an expert AI performance coach. "
                "Your task is to analyze employee feedback and respond ONLY in valid JSON. "
                "The JSON must contain these exact keys: strengths, gaps, summary, next_steps. "
                "Each category should be broken into technical, behavioral, and domain aspects."
            ),
        },
        {"role": "user", "content": prompt},
    ]

    response = client.chat_completion(
        messages=messages,
        max_tokens=600,
        temperature=0.4,
        top_p=0.9    
    )

    # print("\n\n==== RAW MODEL OUTPUT ====\n")
    # print(response)
    # print("\n===========================\n")    

    # Extract generated content
    try:
        if hasattr(response, "choices") and response.choices:
            return response.choices[0].message["content"]
        elif isinstance(response, dict) and "choices" in response:
            return response["choices"][0]["message"]["content"]
        else:
            return str(response)
    except Exception:
        return str(response)


# ==========================================
# JSON PARSING
# ==========================================
def extract_json_from_text(text: str) -> Dict[str, Any]:
    """Extract the JSON portion safely from chat model output (handles [ASS], markdown, etc.)."""
    text = (text or "").strip()

    # 1️⃣ Remove junk tags often returned by chat models
    text = re.sub(r"^\[ASS\]|\[SYS\]|\[USER\]", "", text, flags=re.IGNORECASE).strip()
    text = text.replace("```json", "").replace("```", "").strip()

    # 2️⃣ Direct JSON attempt
    try:
        parsed = json.loads(text)
        if isinstance(parsed, dict):
            return parsed
    except Exception:
        pass

    # 3️⃣ Find JSON block inside text
    match = re.search(r"\{(?:[^{}]|(?R))*\}", text, flags=re.DOTALL)
    if match:
        candidate = match.group(0)
        try:
            parsed = json.loads(candidate)
            if isinstance(parsed, dict):
                return parsed
        except Exception:
            pass

    # 4️⃣ Fallback (summary only)
    return {
        "strengths": {"technical": [], "behavioral": [], "domain": []},
        "gaps": {"technical": [], "behavioral": [], "domain": []},
        "summary": text[:600] + "..." if len(text) > 600 else text,
        "next_steps": [],
    }

# ==========================================
# STRUCTURE VALIDATION
# ==========================================
def ensure_structure(parsed: Dict[str, Any]) -> Dict[str, Any]:
    """Ensure output JSON always has the expected structure."""
    def normalize_section(section):
        if isinstance(section, list):
            return {"technical": section, "behavioral": [], "domain": []}
        if isinstance(section, dict):
            for key in ["technical", "behavioral", "domain"]:
                section.setdefault(key, [])
            return section
        return {"technical": [], "behavioral": [], "domain": []}

    parsed["strengths"] = normalize_section(parsed.get("strengths", {}))
    parsed["gaps"] = normalize_section(parsed.get("gaps", {}))
    parsed.setdefault("summary", "")
    parsed.setdefault("next_steps", [])
    return parsed


# ==========================================
# MAIN EXTRACTION LOGIC
# ==========================================
def extract_strengths_gaps(employee_id: str) -> Dict[str, Any]:
    """Fetch a specific employee’s data, send to model, and format structured output."""
    df = load_data()

    # Match the "Emp Number" column (numeric)
    emp_row = df[df["Emp Number"] == int(employee_id)] if employee_id.isdigit() else pd.DataFrame()
    if emp_row.empty:
        raise ValueError(f"No employee found with ID {employee_id}")

    emp = emp_row.iloc[0]
    prompt = build_prompt(emp)
    raw_output = call_hf_inference(prompt)
    parsed = extract_json_from_text(raw_output)
    structured = ensure_structure(parsed)

    return {
        "employee_id": str(emp.get("Emp Number")),
        "name": emp.get("Emp Name"),
        "role": emp.get("Band"),
        **structured,
    }


# ==========================================
# CLI TEST MODE
# ==========================================
if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="SkillSphere JSON extractor")
    parser.add_argument("--id", "-i", required=True, help="Employee ID (e.g., 3772310)")
    args = parser.parse_args()

    result = extract_strengths_gaps(args.id)
    print(json.dumps(result, indent=2, ensure_ascii=False))
