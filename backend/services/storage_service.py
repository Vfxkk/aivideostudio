import os
import boto3
from botocore.config import Config
import httpx

account_id = os.getenv("CLOUDFLARE_ACCOUNT_ID")
access_key = os.getenv("CLOUDFLARE_ACCESS_KEY_ID")
secret_key = os.getenv("CLOUDFLARE_SECRET_ACCESS_KEY")
bucket_name = os.getenv("CLOUDFLARE_BUCKET_NAME", "aivideos-storage")

s3_client = boto3.client(
    "s3",
    endpoint_url=f"https://{account_id}.r2.cloudflarestorage.com" if account_id else None,
    aws_access_key_id=access_key,
    aws_secret_access_key=secret_key,
    config=Config(signature_version='s3v4')
)

def upload_file(file_path: str, key: str) -> str:
    """Upload local file to R2, return public URL"""
    import os
    import shutil
    filename = os.path.basename(file_path)
    if not account_id:
        # Instead of R2 mock URL, copy to C:/tmp and serve via static
        dest = os.path.join("C:/tmp", filename)
        if file_path != dest:
            shutil.copy2(file_path, dest)
        return f"http://localhost:8000/static/{filename}"
        
    s3_client.upload_file(file_path, bucket_name, key)
    # Using default dev domain format for public access
    return f"https://pub-{account_id}.r2.dev/{key}"

def download_file(url: str, local_path: str) -> str:
    """Download file from URL to local path, return local path"""
    with httpx.stream("GET", url, follow_redirects=True) as response:
        response.raise_for_status()
        with open(local_path, "wb") as f:
            for chunk in response.iter_bytes():
                f.write(chunk)
    return local_path

def delete_file(key: str) -> bool:
    """Delete file from R2"""
    if account_id:
        s3_client.delete_object(Bucket=bucket_name, Key=key)
    return True

def get_presigned_url(key: str, expiry_seconds=86400) -> str:
    """Return temporary download URL valid for 24 hours"""
    if not account_id:
        return f"mock_presigned_url_for_{key}"
        
    url = s3_client.generate_presigned_url(
        ClientMethod='get_object',
        Params={'Bucket': bucket_name, 'Key': key},
        ExpiresIn=expiry_seconds
    )
    return url
