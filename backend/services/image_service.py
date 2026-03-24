import urllib.parse
import httpx
from PIL import Image
from services.storage_service import upload_file

def generate_image_for_scene(visual_prompt: str, scene_number: int, project_id: str) -> str:
    """Generate image using Pollinations.ai and upload to R2"""
    encoded_prompt = urllib.parse.quote(visual_prompt)
    url = f"https://image.pollinations.ai/prompt/{encoded_prompt}?width=1280&height=720&nologo=true&model=flux"
    local_path = f"/tmp/{project_id}_scene_{scene_number}.jpg"
    
    try:
        with httpx.stream("GET", url, timeout=60.0) as response:
            response.raise_for_status()
            with open(local_path, "wb") as f:
                for chunk in response.iter_bytes():
                    f.write(chunk)
    except Exception as e:
        print(f"Failed to generate image for scene {scene_number}: {e}")
        try:
            # Create a default gray placeholder image with Pillow
            img = Image.new('RGB', (1280, 720), color=(50, 50, 60))
            img.save(local_path)
        except:
             pass
    
    key = f"projects/{project_id}/images/scene_{scene_number}.jpg"
    
    try:
        r2_url = upload_file(local_path, key)
    except Exception as e:
        print(f"Upload failed: {e}")
        r2_url = f"mock_url_val_{scene_number}"
        
    return r2_url
