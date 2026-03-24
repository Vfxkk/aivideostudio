from fastapi import APIRouter, Header, HTTPException
from models.schemas import ProjectCreate
import os
from supabase_custom import create_client, Client

router = APIRouter()

supabase_url = os.getenv("SUPABASE_URL", "")
supabase_key = os.getenv("SUPABASE_SERVICE_KEY", "")
supabase: Client = create_client(supabase_url, supabase_key) if supabase_url else None

@router.post("/")
async def create_project(project: ProjectCreate, authorization: str = Header(...)):
    token = authorization.replace("Bearer ", "")
    user_res = supabase.auth.get_user(token)
    if not user_res or not user_res.user:
        raise HTTPException(status_code=401, detail="Unauthorized")
        
    new_project = {
        "user_id": user_res.user.id,
        "title": project.title,
        "script": project.script,
        "video_style": project.video_style,
        "voice_gender": project.voice_gender,
        "voice_language": project.voice_language,
        "status": "pending"
    }
    
    res = supabase.table("projects").insert(new_project).execute()
    if not res.data:
        raise HTTPException(status_code=500, detail="Failed to create project")
        
    return {"project_id": res.data[0]["id"]}

@router.get("/")
def projects_list():
    return {"status": "projects router working"}
