from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ProjectCreate(BaseModel):
    title: str
    script: str
    video_style: str
    voice_gender: str
    voice_language: str

class ProjectResponse(BaseModel):
    id: str
    title: str
    status: str
    progress_percent: int
    final_video_url: Optional[str] = None
    created_at: datetime

class GenerateRequest(BaseModel):
    project_id: str

class GenerateStatus(BaseModel):
    project_id: str
    status: str
    progress_percent: int
    current_step: str
    final_video_url: Optional[str] = None

class PaymentOrderCreate(BaseModel):
    plan: str
    amount_paise: int

class PaymentVerify(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    plan: str
