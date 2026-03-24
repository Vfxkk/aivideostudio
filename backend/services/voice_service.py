import edge_tts
import asyncio
from services.storage_service import upload_file

def generate_voice(full_script: str, language: str, gender: str, project_id: str) -> str:
    """Generate TTS using edge-tts and upload to R2"""
    voice_map = {
        "hi_female": "hi-IN-SwaraNeural",
        "hi_male": "hi-IN-MadhurNeural",
        "en_female": "en-US-JennyNeural",
        "en_male": "en-US-GuyNeural"
    }
    
    voice_key = f"{language}_{gender}"
    voice = voice_map.get(voice_key, "hi-IN-SwaraNeural")
    
    output_path = f"/tmp/{project_id}_voice.mp3"
    
    async def generate():
        communicate = edge_tts.Communicate(text=full_script, voice=voice, rate="+0%", volume="+0%")
        await communicate.save(output_path)
    
    try:
        asyncio.run(generate())
    except Exception as e:
        print(f"TTS generation error: {e}")
    
    key = f"projects/{project_id}/voice.mp3"
    try:
        r2_url = upload_file(output_path, key)
    except Exception as e:
        r2_url = f"mock_url_voice"
        print(e)
        
    return r2_url
