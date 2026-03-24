import json
import os

target_dir = r"c:\Users\manis\AI Video Studio\aivideostudio\colab"
os.makedirs(target_dir, exist_ok=True)
backend_dir = r"c:\Users\manis\AI Video Studio\aivideostudio\backend"

cells = []

# CELL 1
cells.append({
  "cell_type": "markdown",
  "metadata": {},
  "source": [
    "# AI Video Studio — Backend on Google Colab\n",
    "## Yeh notebook aapka poora AI backend run karti hai FREE mein\n",
    "### Instructions: Sare cells run karo upar se neeche"
  ]
})

# CELL 2
cells.append({
  "cell_type": "code",
  "execution_count": None,
  "metadata": {},
  "outputs": [],
  "source": [
    "!pip install fastapi uvicorn supabase httpx edge-tts ffmpeg-python boto3 Pillow groq python-dotenv pydantic aiofiles nest-asyncio pyngrok python-multipart razorpay\n"
  ]
})

# CELL 3
cells.append({
  "cell_type": "code",
  "execution_count": None,
  "metadata": {},
  "outputs": [],
  "source": [
    "import os\n",
    "os.environ['SUPABASE_URL'] = 'YOUR_SUPABASE_URL_HERE'\n",
    "os.environ['SUPABASE_SERVICE_KEY'] = 'YOUR_SUPABASE_SERVICE_KEY_HERE'\n",
    "os.environ['CLOUDFLARE_ACCOUNT_ID'] = 'YOUR_CLOUDFLARE_ACCOUNT_ID_HERE'\n",
    "os.environ['CLOUDFLARE_ACCESS_KEY_ID'] = 'YOUR_ACCESS_KEY_HERE'\n",
    "os.environ['CLOUDFLARE_SECRET_ACCESS_KEY'] = 'YOUR_SECRET_KEY_HERE'\n",
    "os.environ['CLOUDFLARE_BUCKET_NAME'] = 'aivideos-storage'\n",
    "os.environ['RAZORPAY_KEY_ID'] = 'YOUR_RAZORPAY_KEY_HERE'\n",
    "os.environ['RAZORPAY_KEY_SECRET'] = 'YOUR_RAZORPAY_SECRET_HERE'\n",
    "os.environ['FRONTEND_URL'] = 'YOUR_VERCEL_URL_HERE'\n"
  ]
})

# CELL 4
cells.append({
  "cell_type": "code",
  "execution_count": None,
  "metadata": {},
  "outputs": [],
  "source": [
    "!apt-get update\n",
    "!apt-get install -y ffmpeg\n",
    "!ffmpeg -version\n"
  ]
})

# Setup dirs cell
cells.append({
  "cell_type": "code",
  "execution_count": None,
  "metadata": {},
  "outputs": [],
  "source": [
    "!mkdir -p routers models services\n",
    "!touch __init__.py routers/__init__.py models/__init__.py services/__init__.py\n"
  ]
})

# File cells
files_to_read = [
    "main.py",
    "models/schemas.py",
    "services/storage_service.py",
    "services/scene_parser.py",
    "services/image_service.py",
    "services/voice_service.py",
    "services/video_editor.py",
    "routers/projects.py",
    "routers/payment.py",
    "routers/generate.py",
    "routers/auth.py"
]

for filepath in files_to_read:
    abs_path = os.path.join(backend_dir, os.path.normpath(filepath))
    with open(abs_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # We write directly to the path matching the created directories in Colab
    source_str = f"%%writefile {filepath}\n" + content
    
    cells.append({
      "cell_type": "code",
      "execution_count": None,
      "metadata": {},
      "outputs": [],
      "source": [source_str]
    })

# Start Server cell
cells.append({
  "cell_type": "code",
  "execution_count": None,
  "metadata": {},
  "outputs": [],
  "source": [
    "import nest_asyncio\n",
    "from pyngrok import ngrok\n",
    "import uvicorn\n",
    "import threading\n",
    "\n",
    "nest_asyncio.apply()\n",
    "\n",
    "# Start ngrok tunnel\n",
    "# Note: ngrok now heavily restricts free users without auth tokens. You may need to run `!ngrok config add-authtoken <TOKEN>` before.\n",
    "public_url = ngrok.connect(8000)\n",
    "print(f\"Backend URL: {public_url}\")\n",
    "print(f\"Copy this URL and put it in your Vercel NEXT_PUBLIC_API_URL environment variable\")\n",
    "\n",
    "def run():\n",
    "    uvicorn.run(\"main:app\", host=\"0.0.0.0\", port=8000)\n",
    "\n",
    "thread = threading.Thread(target=run)\n",
    "thread.start()\n"
  ]
})

# Health check
cells.append({
  "cell_type": "code",
  "execution_count": None,
  "metadata": {},
  "outputs": [],
  "source": [
    "import requests\n",
    "import time\n",
    "time.sleep(3)\n",
    "response = requests.get(\"http://localhost:8000/\")\n",
    "print(\"Backend status:\", response.json())\n"
  ]
})

# Instructions markdown
cells.append({
  "cell_type": "markdown",
  "metadata": {},
  "source": [
    "## Backend chal raha hai!\n",
    "### Ab kya karo:\n",
    "1. Upar diya gaya **Backend URL** copy karo\n",
    "2. Vercel dashboard mein jaao (apne frontend deployment pe)\n",
    "3. Environment Variables mein `NEXT_PUBLIC_API_URL` me ye url set karo\n",
    "4. Vercel **redeploy** karo\n",
    "5. Yeh Colab notebook band mat karo jab tak processing hoti hai!\n",
    "6. Free plan mein 12 ghante ke baad session expire ho jata hai — dobara run karna padega\n",
    "\n",
    "### Important Notes:\n",
    "- Har baar Colab band hone ke baad cells dobara run karni padegi\n",
    "- Aapka user/project data Supabase mein permanently safe rahega\n",
    "- Agar notebook band ho jaaye, sirf processing rukegi, accounts/data nahi jaayega!"
  ]
})

notebook = {
  "cells": cells,
  "metadata": {
    "colab": {
      "provenance": []
    },
    "kernelspec": {
      "display_name": "Python 3",
      "name": "python3"
    },
    "language_info": {
      "name": "python"
    }
  },
  "nbformat": 4,
  "nbformat_minor": 0
}

with open(os.path.join(target_dir, "AI_Video_Studio_Backend.ipynb"), "w", encoding='utf-8') as f:
    json.dump(notebook, f, indent=2)

print(f"Created notebook at {target_dir}\\AI_Video_Studio_Backend.ipynb")
