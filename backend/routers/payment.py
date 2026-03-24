from fastapi import APIRouter, Header, HTTPException
from models.schemas import PaymentOrderCreate, PaymentVerify
import os
import hmac
import hashlib
from supabase_custom import create_client, Client
import razorpay

router = APIRouter()

supabase_url = os.getenv("SUPABASE_URL", "")
supabase_key = os.getenv("SUPABASE_SERVICE_KEY", "")
supabase: Client = create_client(supabase_url, supabase_key) if supabase_url else None

RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID")
RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET")

rzp_client = None
if RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET:
    rzp_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))

@router.post("/create-order")
async def create_order(req: PaymentOrderCreate, authorization: str = Header(...)):
    token = authorization.replace("Bearer ", "")
    user_res = supabase.auth.get_user(token)
    if not user_res or not user_res.user:
        raise HTTPException(status_code=401, detail="Unauthorized")
        
    user_id = user_res.user.id
    
    if not rzp_client:
        return {
            "order_id": f"mock_order_{user_id[:8]}_{req.plan}",
            "amount": req.amount_paise,
            "currency": "INR"
        }
    
    order = rzp_client.order.create({
        'amount': req.amount_paise,
        'currency': 'INR',
        'receipt': f"order_{user_id[:8]}_{req.plan}", # Substring to prevent length overflow
        'notes': { 'plan': req.plan, 'user_id': user_id }
    })
    
    return {
        "order_id": order['id'],
        "amount": req.amount_paise,
        "currency": "INR"
    }

@router.post("/verify")
async def verify_payment(req: PaymentVerify, authorization: str = Header(...)):
    token = authorization.replace("Bearer ", "")
    user_res = supabase.auth.get_user(token)
    if not user_res or not user_res.user:
        raise HTTPException(status_code=401, detail="Unauthorized")
        
    user_id = user_res.user.id
    
    if req.razorpay_order_id.startswith("mock_order_"):
        pass # allow mock response
    else:
        if not RAZORPAY_KEY_SECRET:
            raise HTTPException(status_code=500, detail="Razorpay secret not configured")
        # Custom verification logic based on user specifications
        msg = f"{req.razorpay_order_id}|{req.razorpay_payment_id}"
        generated_sig = hmac.new(
            RAZORPAY_KEY_SECRET.encode('utf-8'),
            msg.encode('utf-8'),
            hashlib.sha256
        ).hexdigest()
        
        if generated_sig != req.razorpay_signature:
            raise HTTPException(status_code=400, detail="Invalid payment signature")

    # Payment successful, logic triggered to update user profile plan and limits
    plan_credits = {
        "pro": 20,
        "business": 9999
    }
    credits_to_add = plan_credits.get(req.plan, 0)
    
    # Read current state
    user_data = supabase.table('users').select('credits_remaining').eq('id', user_id).single().execute()
    current_credits = user_data.data.get('credits_remaining', 0) if user_data.data else 0
    
    # Write updated state
    supabase.table('users').update({
        'plan': req.plan,
        'credits_remaining': current_credits + credits_to_add
    }).eq('id', user_id).execute()
    
    # Save transaction receipt logic correctly
    supabase.table('subscriptions').insert({
        'user_id': user_id,
        'plan': req.plan,
        'status': 'active',
        'amount_paise': 49900 if req.plan == 'pro' else 149900,
        'razorpay_order_id': req.razorpay_order_id,
        'razorpay_payment_id': req.razorpay_payment_id,
        'razorpay_signature': req.razorpay_signature
    }).execute()
    
    return {"success": True}
