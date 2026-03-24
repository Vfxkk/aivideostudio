from fastapi import APIRouter, BackgroundTasks, Header, HTTPException
from pydantic import BaseModel
import os
import time
from supabase_custom import create_client, Client

from services.scene_parser import parse_script_to_scenes
from services.image_service import generate_image_for_scene
from services.voice_service import generate_voice
from services.video_editor import create_video_from_images

router = APIRouter()

supabase_url = os.getenv("SUPABASE_URL", "")
supabase_key = os.getenv("SUPABASE_SERVICE_KEY", "")
supabase: Client = create_client(supabase_url, supabase_key) if supabase_url else None

class GenerateStart(BaseModel):
    project_id: str

def update_progress(project_id: str, percent: int, step_name: str):
    if not supabase: return
    supabase.table('projects').update({
        'progress_percent': percent,
        'current_step': step_name
    }).eq('id', project_id).execute()

async def run_pipeline(project_id: str, user_id: str):
    if not supabase: return
    try:
        res = supabase.table('projects').select('*').eq('id', project_id).single().execute()
        project = res.data
        if not project:
            return
            
        user_res = supabase.table('users').select('plan').eq('id', user_id).single().execute()
        plan = user_res.data.get('plan', 'free') if user_res.data else 'free'
        
        # 1. Parse Script (0 - 15%)
        update_progress(project_id, 10, "Analyzing script...")
        scenes = parse_script_to_scenes(project['script'], project['video_style'], project['voice_language'])
        
        scenes_to_insert = []
        for sc in scenes:
            scenes_to_insert.append({
                'project_id': project_id,
                'scene_number': sc['scene_number'],
                'scene_text': sc['scene_text'],
                'visual_prompt': sc['visual_prompt'],
                'duration_seconds': sc['duration_seconds'],
                'status': 'processing'
            })
        if scenes_to_insert:
            supabase.table('scenes').insert(scenes_to_insert).execute()
            
        update_progress(project_id, 20, "Script complete!")
        
        # 2. Generate Images (20 - 55%)
        update_progress(project_id, 25, "Generating AI images...")
        for i, scene in enumerate(scenes):
            img_url = generate_image_for_scene(scene['visual_prompt'], scene['scene_number'], project_id)
            scene['image_url'] = img_url
            supabase.table('scenes').update({'image_url': img_url}).eq('project_id', project_id).eq('scene_number', scene['scene_number']).execute()
            progress = 25 + int((i+1)/len(scenes) * 30)
            update_progress(project_id, progress, f"Image {i+1}/{len(scenes)} generated")
            
        update_progress(project_id, 55, "All images ready!")
        
        # 3. Generate Voice (55 - 70%)
        update_progress(project_id, 60, "Generating voice...")
        voice_url = generate_voice(project['script'], project['voice_language'], project['voice_gender'], project_id)
        update_progress(project_id, 70, "Voice ready!")
        
        # 4 & 5. Video Editing (70 - 95%)
        update_progress(project_id, 75, "Creating video clips...")
        scenes_data_res = supabase.table('scenes').select('*').eq('project_id', project_id).order('scene_number').execute()
        scenes_data = scenes_data_res.data
        
        final_video_url = create_video_from_images(project_id, scenes_data, voice_url, plan)
        update_progress(project_id, 95, "Final editing in progress...")
        
        supabase.table('projects').update({
            'status': 'completed',
            'progress_percent': 100,
            'current_step': 'Video is ready!',
            'final_video_url': final_video_url
        }).eq('id', project_id).execute()
        
        try:
            supabase.rpc('decrement_credits', {'user_id': user_id}).execute()
        except:
            user_data = supabase.table('users').select('credits_remaining').eq('id', user_id).single().execute()
            if user_data.data:
                new_credits = max(0, user_data.data.get('credits_remaining', 0) - 1)
                supabase.table('users').update({'credits_remaining': new_credits}).eq('id', user_id).execute()
            
    except Exception as e:
        import traceback
        traceback.print_exc()
        try:
            supabase.table('projects').update({
                'status': 'failed',
                'error_message': str(e)
            }).eq('id', project_id).execute()
        except:
            pass

@router.post("/start")
async def start_generation(req: GenerateStart, background_tasks: BackgroundTasks, authorization: str = Header(...)):
    token = authorization.replace("Bearer ", "")
    user_res = supabase.auth.get_user(token)
    if not user_res or not user_res.user:
        raise HTTPException(status_code=401, detail="Unauthorized")
        
    user_id = user_res.user.id
    
    proj_res = supabase.table('projects').select('*').eq('id', req.project_id).eq('user_id', user_id).execute()
    if not proj_res.data:
        raise HTTPException(status_code=404, detail="Project not found")
        
    user_data = supabase.table('users').select('credits_remaining').eq('id', user_id).single().execute()
    if not user_data.data or user_data.data.get('credits_remaining', 0) <= 0:
        raise HTTPException(status_code=402, detail="Insufficient credits")
        
    supabase.table('projects').update({
        'status': 'processing',
        'progress_percent': 0,
        'current_step': 'Starting pipeline...',
        'error_message': None
    }).eq('id', req.project_id).execute()
    
    background_tasks.add_task(run_pipeline, req.project_id, user_id)
    return {"success": True, "message": "Generation started"}

@router.get("/status/{project_id}")
async def get_status(project_id: str, authorization: str = Header(None)):
    res = supabase.table('projects').select('status, progress_percent, current_step, final_video_url, error_message').eq('id', project_id).single().execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"status": "success", "data": res.data}
