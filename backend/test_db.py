import os
from supabase_custom import create_client, Client
from dotenv import load_dotenv

load_dotenv()

supabase_url = os.getenv("SUPABASE_URL")
supabase_key = os.getenv("SUPABASE_SERVICE_KEY")

if not supabase_url or not supabase_key:
    print("Missing Supabase credentials in .env")
    exit(1)

supabase: Client = create_client(supabase_url, supabase_key)

try:
    # Try to select from the 'users' table
    res = supabase.table('users').select('*').limit(1).execute()
    print("SUCCESS: 'users' table exists.")
except Exception as e:
    print(f"ERROR: Could not find 'users' table. Have you run the schema.sql? {e}")
