from fastapi import APIRouter

router = APIRouter()

@router.get("/")
def auth_status():
    return {"status": "auth router working"}
