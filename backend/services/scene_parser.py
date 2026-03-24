import os
import re
import json

def parse_script_to_scenes(script: str, style: str, language: str) -> list:
    api_key = os.getenv("GROQ_API_KEY")
    if api_key:
        try:
            from groq import Groq
            client = Groq(api_key=api_key)
            prompt = f"Style: {style}, Language: {language}\nScript: {script}"
            response = client.chat.completions.create(
                model="llama-3.1-8b-instant",
                messages=[
                    {
                        "role": "system", 
                        "content": "You are a video scene analyzer. Split the script into scenes for video. For each scene give: scene_number (int), scene_text (str), visual_prompt (English prompt for image generation). Minimum 4 scenes, maximum 12 scenes. Return ONLY a valid JSON array, nothing else."
                    },
                    {"role": "user", "content": prompt}
                ]
            )
            content = response.choices[0].message.content
            if content.startswith("```json"):
                content = content[7:-3]
            elif content.startswith("```"):
                content = content[3:-3]
                
            scenes = json.loads(content)
            for sc in scenes:
                sc["duration_seconds"] = sc.get("duration_seconds", 3.0)
            if len(scenes) >= 4:
                return scenes[:12]
        except Exception as e:
            print(f"Groq API failed: {e}. Falling back to text splitting.")

    # Primary / Fallback Method
    sentences = re.split(r'[।\.!\?]\s*', script)
    sentences = [s.strip() for s in sentences if s.strip()]
    
    scenes = []
    scene_number = 1
    
    for i in range(0, len(sentences), 2):
        chunk = sentences[i:i+2]
        scene_text = " ".join(chunk) + "."
        if len(scene_text) < 5: continue
        
        suffix_map = {
            "cinematic": ", cinematic shot, dramatic lighting, film quality, 8k",
            "cartoon": ", cartoon style, colorful, animated, bright colors",
            "realistic": ", photorealistic, real photograph, high detail, 4k",
            "minimal": ", minimal design, clean background, simple illustration"
        }
        suffix = suffix_map.get(style, "")
        
        visual_prompt = f"{scene_text[:100]} {suffix}"
        
        scenes.append({
            "scene_number": scene_number,
            "scene_text": scene_text,
            "visual_prompt": visual_prompt.strip(),
            "duration_seconds": 3.0
        })
        scene_number += 1
        
        if scene_number > 12:
            break
            
    # Guarantee at least 4 scenes if short
    if len(scenes) < 4 and len(scenes) > 0:
        for _ in range(4 - len(scenes)):
            scenes.append({
                "scene_number": scene_number,
                "scene_text": scenes[-1]["scene_text"],
                "visual_prompt": scenes[-1]["visual_prompt"],
                "duration_seconds": 3.0
            })
            scene_number += 1
            
    return scenes
