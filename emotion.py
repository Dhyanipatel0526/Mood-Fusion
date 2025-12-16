from functools import lru_cache
from transformers import pipeline

# A small English emotion model (downloads on first run)
MODEL_NAME = "j-hartmann/emotion-english-distilroberta-base"

@lru_cache(maxsize=1)
def get_emotion_pipeline():
    # device=-1 means CPU
    return pipeline("text-classification", model=MODEL_NAME, top_k=1)

def detect_emotion(text: str) -> tuple[str, float]:
    clf = get_emotion_pipeline()
    result = clf(text)
    # result looks like: [[{'label': 'joy', 'score': 0.98}]]
    top = result[0][0]
    return top["label"], float(top["score"])
