"""
Simple Gradio UI for SkillSphere.
Accepts an Employee ID, calls the extractor, and displays:
- Analysis (role, strengths, gaps, summary)
"""

import gradio as gr

# import the extraction function
from app.extract import extract_strengths_gaps


def run_pipeline(employee_id: str):
    """
    Called by Gradio when Generate is clicked.
    """
    if not employee_id or not str(employee_id).strip():
        return "Enter an employee id (e.g., E1001)", "", ""

    try:
        res = extract_strengths_gaps(str(employee_id).strip())
    except Exception as e:
        # show the error in the analysis box for debugging
        return f"Error: {e}", "", ""

    # Build a readable analysis
    strengths = ", ".join(res.get("strengths") or []) or "—"
    gaps = ", ".join(res.get("gaps") or []) or "—"
    summary = res.get("summary") or "—"

    analysis_text = (
        f"Employee: {res.get('name','-')} ({res.get('employee_id')})\n"
        f"Role: {res.get('role','-')}\n\n"
        f"Strengths: {strengths}\n"
        f"Gaps: {gaps}\n\n"
        f"Summary: {summary}\n\n"
    )

    # Plan and mentors are placeholders for now (we will implement soon)
    plan_text = "Plan will be generated in the next step."
    mentors_text = "Mentor matches will be computed in a later step."

    return analysis_text, plan_text, mentors_text


def build_ui():
    with gr.Blocks(title="SkillSphere — AI Coaching Station") as demo:
        gr.Markdown("# SkillSphere — AI Coaching Station")
        gr.Markdown("Enter an Employee ID and click **Generate** to analyze feedback and identify strengths/gaps.")

        with gr.Row():
            emp_id = gr.Textbox(label="Employee ID", placeholder="E1001")
            run_btn = gr.Button("Generate")

        analysis = gr.Textbox(label="Analysis", lines=10)
        plan = gr.Textbox(label="Personalized Plan ", lines=6)
        mentors = gr.Textbox(label="Mentor Matches ", lines=6)

        run_btn.click(fn=run_pipeline, inputs=emp_id, outputs=[analysis, plan, mentors])

    return demo


if __name__ == "__main__":
    app = build_ui()
    app.launch()
