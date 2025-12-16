from .session import engine
from .base import Base
from ..models import user, mood_entry

def init_db():
    Base.metadata.create_all(bind=engine)
