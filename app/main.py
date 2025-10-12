"""
SkillSphere — AI Coaching Station
---------------------------------
Gradio interface for analyzing employee performance data.
Reads structured model output (strengths/gaps/summary/next_steps)
and displays it in a clean, organized, user-friendly format.
"""

import gradio as gr
from app.extract import extract_strengths_gaps


# ------------------------------------------
# Helper functions
# ------------------------------------------
def clean_list(items):
    """Ensure valid list format and remove empties."""
    if not items:
        return []
    if isinstance(items, dict):
        flat = []
        for val in items.values():
            if isinstance(val, list):
                flat.extend(val)
            elif isinstance(val, str):
                flat.append(val)
        items = flat
    elif not isinstance(items, list):
        items = [str(items)]
    return [i.strip() for i in items if i and str(i).strip()]


def format_points(items):
    """Format list of points with markdown-friendly bullets."""
    items = clean_list(items)
    if not items:
        return "—"
    return "<br>• " + "<br>• ".join(items)


def section(title_emoji, title, strengths_dict, gaps_dict):
    """Format each dimension (Technical / Behavioral / Domain)."""
    return f"""
### {title_emoji} {title}

**<span style='color:green'>Technical Strengths:</span>**  
{format_points(strengths_dict.get("technical", []))}  

**<span style='color:red'>Technical Gaps:</span>**  
{format_points(gaps_dict.get("technical", []))}  

**<span style='color:green'>Behavioral Strengths:</span>**  
{format_points(strengths_dict.get("behavioral", []))}  

**<span style='color:red'>Behavioral Gaps:</span>**  
{format_points(gaps_dict.get("behavioral", []))}  

**<span style='color:green'>Domain Strengths:</span>**  
{format_points(strengths_dict.get("domain", []))}  

**<span style='color:red'>Domain Gaps:</span>**  
{format_points(gaps_dict.get("domain", []))}
"""


# ------------------------------------------
# Core processing pipeline
# ------------------------------------------
def run_pipeline(employee_id: str):
    """Triggered when 'Generate' is clicked."""
    if not employee_id or not str(employee_id).strip():
        return "⚠️ Please enter a valid Employee ID.", "", ""

    try:
        res = extract_strengths_gaps(str(employee_id).strip())
    except Exception as e:
        return f"❌ Error: {e}", "", ""

    strengths = res.get("strengths", {})
    gaps = res.get("gaps", {})
    summary = res.get("summary", "—")
    next_steps = res.get("next_steps", [])

    # Fallbacks for robustness
    if isinstance(strengths, list):
        strengths = {"technical": strengths, "behavioral": [], "domain": []}
    if isinstance(gaps, list):
        gaps = {"technical": gaps, "behavioral": [], "domain": []}

    # Build analysis section
    analysis_text = f"""
### 👤 {res.get('name','-')} ({res.get('employee_id')})
**Role:** {res.get('role','-')}

---

{section("🧠", "Detailed Analysis", strengths, gaps)}

---

### 🪄 Summary
{summary}
"""

    # Build Personalized Plan
    plan_text = (
        "### 🎯 Personalized Plan<br>" + "<br>• " + "<br>• ".join(clean_list(next_steps))
        if next_steps else
        "### 🎯 Personalized Plan<br>No personalized recommendations yet."
    )

    # Placeholder for mentor recommendations
    mentors_text = (
        "### 👥 Mentor Matches<br>"
        "Mentor suggestions will be added in the next phase."
    )

    return analysis_text.strip(), plan_text, mentors_text


# ------------------------------------------
# Gradio UI setup
# ------------------------------------------
def build_ui():
    with gr.Blocks(title="SkillSphere — AI Coaching Station") as demo:
        gr.Markdown(
            """
            # 🌟 SkillSphere — AI Coaching Station  
            An AI-powered assistant that analyzes employee feedback and identifies  
            **Technical**, **Behavioral**, and **Domain** strengths and development areas.
            """
        )

        with gr.Row():
            emp_id = gr.Textbox(label="Employee ID", placeholder="Enter e.g., 3772310", scale=3)
            run_btn = gr.Button("🚀 Generate", scale=1)

        with gr.Row():
            analysis = gr.Markdown(label="Analysis")

        with gr.Row():
            plan = gr.Markdown(label="Personalized Plan")

        with gr.Row():
            mentors = gr.Markdown(label="Mentor Matches")

        run_btn.click(fn=run_pipeline, inputs=emp_id, outputs=[analysis, plan, mentors])

    return demo


if __name__ == "__main__":
    app = build_ui()
    app.launch()
