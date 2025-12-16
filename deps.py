from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session
from jose.exceptions import JWTError

from .db.session import get_db
from .core.security import decode_token

auth_scheme = HTTPBearer()

def get_current_user_email(
    creds: HTTPAuthorizationCredentials = Depends(auth_scheme),
) -> str:
    token = creds.credentials
    try:
        payload = decode_token(token)
        sub = payload.get("sub")
        if not sub:
            raise HTTPException(status_code=401, detail="Invalid token")
        return sub
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

def db_dep():
    return Depends(get_db)

def user_email_dep():
    return Depends(get_current_user_email)
