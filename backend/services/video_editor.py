import os
import subprocess
from services.storage_service import download_file, upload_file

def create_video_from_images(project_id: str, scenes: list, voice_url: str, plan: str) -> str:
    # Look for portable ffmpeg in the project root
    custom_ffmpeg = "C:/Users/manis/AI Video Studio/ffmpeg_bin/ffmpeg.exe"
    ffmpeg_cmd = custom_ffmpeg if os.path.exists(custom_ffmpeg) else "ffmpeg"
    ffprobe_cmd = "C:/Users/manis/AI Video Studio/ffmpeg_bin/ffprobe.exe" if os.path.exists("C:/Users/manis/AI Video Studio/ffmpeg_bin/ffprobe.exe") else "ffprobe"
    
    # Use plan to determine if watermark needed ('free')
    
    for i, scene in enumerate(scenes):
        img_url = scene.get('image_url')
        if img_url:
            try:
                download_file(img_url, f"/tmp/{project_id}_img_{i}.jpg")
            except Exception as e:
                print(f"Failed to download {img_url}: {e}")
            
    clips = []
    for i, scene in enumerate(scenes):
        img_path = f"/tmp/{project_id}_img_{i}.jpg"
        if not os.path.exists(img_path):
            continue
            
        clip_path = f"/tmp/{project_id}_clip_{i}.mp4"
        cmd = [
            ffmpeg_cmd, "-y", "-loop", "1", "-i", img_path,
            "-vf", "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,zoompan=z='min(zoom+0.001,1.3)':d=90:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)',fps=30",
            "-t", "3", "-c:v", "libx264", "-pix_fmt", "yuv420p",
            clip_path
        ]
        try:
            subprocess.run(cmd, check=True, capture_output=True)
            clips.append(clip_path)
        except subprocess.CalledProcessError as e:
             print(f"FFmpeg error on clip {i}: {e.stderr}")

    if not clips:
        raise Exception("No valid image clips were generated")

    concat_path = f"/tmp/{project_id}_concat.txt"
    with open(concat_path, "w") as f:
        for clip in clips:
            f.write(f"file '{clip}'\n")
            
    merged_path = f"/tmp/{project_id}_merged.mp4"
    subprocess.run([
        ffmpeg_cmd, "-y", "-f", "concat", "-safe", "0", "-i", concat_path,
        "-c", "copy", merged_path
    ], check=True, capture_output=True)
    
    voice_path = f"/tmp/{project_id}_voice.mp3"
    try:
        download_file(voice_url, voice_path)
    except:
        pass # Handle case if voice download fails (e.g., local mock url scenario)
    
    with_voice_path = f"/tmp/{project_id}_with_voice.mp4"
    if os.path.exists(voice_path):
        subprocess.run([
            ffmpeg_cmd, "-y", "-i", merged_path, "-i", voice_path,
            "-c:v", "copy", "-c:a", "aac", "-shortest",
            with_voice_path
        ], check=True, capture_output=True)
    else:
        # Fallback if no voice
        import shutil
        shutil.copyfile(merged_path, with_voice_path)
    
    # Check duration for fade
    result = subprocess.run([ffprobe_cmd, "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", with_voice_path], capture_output=True, text=True)
    try:
        duration = float(result.stdout.strip())
    except:
        duration = 10.0
        
    faded_path = f"/tmp/{project_id}_faded.mp4"
    subprocess.run([
        ffmpeg_cmd, "-y", "-i", with_voice_path,
        "-vf", f"fade=in:0:15,fade=out:st={max(0.0, duration-0.5)}:d=0.5",
        "-c:a", "copy",
        faded_path
    ], check=True, capture_output=True)
    
    final_path = faded_path
    watermarked_path = f"/tmp/{project_id}_watermarked.mp4"
    if plan == 'free':
        cmd = [
            ffmpeg_cmd, "-y", "-i", faded_path,
            "-vf", "drawtext=text='AI Video Studio':fontsize=24:fontcolor=white@0.6:x=w-tw-20:y=h-th-20"
        ]
        try:
            subprocess.run(cmd + [watermarked_path], check=True, capture_output=True)
            final_path = watermarked_path
        except subprocess.CalledProcessError as e:
            print(f"Font watermark failed, ignoring watermark. {e.stderr}")
        
    key = f"projects/{project_id}/final_video.mp4"
    try:
        r2_url = upload_file(final_path, key)
    except Exception as e:
        print(f"R2 upload final video error: {e}")
        r2_url = f"mock_video_url.mp4"
    
    # Cleanup files
    paths_to_clean = [
       concat_path, merged_path, with_voice_path, faded_path, 
       watermarked_path, voice_path
    ] + clips + [f"/tmp/{project_id}_img_{i}.jpg" for i in range(len(scenes))]
    
    for p in paths_to_clean:
       if os.path.exists(p): 
           try:
               os.remove(p)
           except:
               pass
               
    return r2_url
