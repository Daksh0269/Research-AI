from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel
from pipline import run_research_pipeline

app = FastAPI(title="Research AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ResearchRequest(BaseModel):
    topic: str


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/research")
async def research(req: ResearchRequest):
    topic = req.topic.strip()
    if not topic:
        return {"error": "Topic is required"}
    state = await run_in_threadpool(run_research_pipeline, topic)
    return {
        "topic": topic,
        "report": state.get("report", ""),
        "feedback": state.get("feedback", ""),
        "search_results": state.get("search_results", ""),
        "scraped_content": state.get("scraped_content", ""),
    }
