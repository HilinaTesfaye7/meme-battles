-- Create demo users for testing
-- Note: These are created directly in auth.users table for testing purposes
-- In production, users should be created through Supabase Auth API

-- Insert demo users into auth.users table
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  recovery_sent_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES 
(
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'demo@memebattles.com',
  crypt('demo123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Demo User"}',
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
),
(
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'test@memebattles.com',
  crypt('test123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Test User"}',
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
);

-- Create corresponding user profiles
INSERT INTO public.user_profiles (id, username, full_name, avatar_url, bio, level, total_score, memes_created, votes_cast, challenges_won)
SELECT 
  u.id,
  CASE 
    WHEN u.email = 'demo@memebattles.com' THEN 'demo_user'
    WHEN u.email = 'test@memebattles.com' THEN 'test_user'
  END,
  COALESCE(u.raw_user_meta_data->>'full_name', 'Demo User'),
  NULL,
  CASE 
    WHEN u.email = 'demo@memebattles.com' THEN 'Demo user for testing the Meme Battles platform'
    WHEN u.email = 'test@memebattles.com' THEN 'Test user account for development'
  END,
  1,
  0,
  0,
  0,
  0
FROM auth.users u 
WHERE u.email IN ('demo@memebattles.com', 'test@memebattles.com')
ON CONFLICT (id) DO NOTHING;
