from pydantic import BaseModel
from datetime import datetime

class AnalyzeRequest(BaseModel):
    text: str
    note: str | None = None
    save: bool = True

class AnalyzeResponse(BaseModel):
    emotion: str
    confidence: float

class MoodEntryOut(BaseModel):
    id: int
    text: str
    emotion: str
    confidence: float
    note: str | None
    created_at: datetime

class AnalyticsPoint(BaseModel):
    emotion: str
    count: int

class AnalyticsResponse(BaseModel):
    totals: list[AnalyticsPoint]
    last7days: list[MoodEntryOut]
