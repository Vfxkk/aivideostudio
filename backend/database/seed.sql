-- Insert 2 dummy users for testing
INSERT INTO public.users (id, email, full_name, plan, credits_remaining)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'free_user@example.com', 'Free Test User', 'free', 2),
  ('22222222-2222-2222-2222-222222222222', 'pro_user@example.com', 'Pro Test User', 'pro', 50)
ON CONFLICT (email) DO NOTHING;

-- Insert 2 dummy projects for the first user
INSERT INTO public.projects (id, user_id, title, script, video_style, status, progress_percent, current_step)
VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Sample Project 1', 'Sample script 1.', 'cinematic', 'completed', 100, 'Done'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111', 'Sample Project 2', 'Sample script 2.', 'minimal', 'processing', 50, 'Generating Images')
ON CONFLICT DO NOTHING;
