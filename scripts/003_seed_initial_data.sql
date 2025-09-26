-- Insert popular meme templates
INSERT INTO public.meme_templates (name, image_url, text_positions, category, is_trending) VALUES
(
  'Drake Pointing',
  '/placeholder.svg?height=400&width=400',
  '[
    {"x": 10, "y": 50, "width": 200, "height": 60, "fontSize": 24, "color": "#000000"},
    {"x": 10, "y": 250, "width": 200, "height": 60, "fontSize": 24, "color": "#000000"}
  ]'::jsonb,
  'reaction',
  true
),
(
  'Distracted Boyfriend',
  '/placeholder.svg?height=400&width=600',
  '[
    {"x": 50, "y": 20, "width": 150, "height": 40, "fontSize": 18, "color": "#000000"},
    {"x": 250, "y": 20, "width": 150, "height": 40, "fontSize": 18, "color": "#000000"},
    {"x": 450, "y": 20, "width": 150, "height": 40, "fontSize": 18, "color": "#000000"}
  ]'::jsonb,
  'reaction',
  true
),
(
  'Woman Yelling at Cat',
  '/placeholder.svg?height=400&width=600',
  '[
    {"x": 50, "y": 50, "width": 200, "height": 60, "fontSize": 20, "color": "#000000"},
    {"x": 350, "y": 50, "width": 200, "height": 60, "fontSize": 20, "color": "#000000"}
  ]'::jsonb,
  'reaction',
  true
),
(
  'This is Fine',
  '/placeholder.svg?height=400&width=400',
  '[
    {"x": 50, "y": 350, "width": 300, "height": 40, "fontSize": 18, "color": "#000000"}
  ]'::jsonb,
  'situation',
  false
),
(
  'Expanding Brain',
  '/placeholder.svg?height=600&width=400',
  '[
    {"x": 50, "y": 50, "width": 300, "height": 30, "fontSize": 16, "color": "#000000"},
    {"x": 50, "y": 200, "width": 300, "height": 30, "fontSize": 16, "color": "#000000"},
    {"x": 50, "y": 350, "width": 300, "height": 30, "fontSize": 16, "color": "#000000"},
    {"x": 50, "y": 500, "width": 300, "height": 30, "fontSize": 16, "color": "#000000"}
  ]'::jsonb,
  'progression',
  false
);

-- Insert sample daily challenges
INSERT INTO public.daily_challenges (title, description, theme, start_date, end_date, prize_description) VALUES
(
  'Monday Motivation Memes',
  'Create the funniest meme about Monday motivation (or lack thereof)!',
  'motivation',
  CURRENT_DATE,
  CURRENT_DATE + INTERVAL '1 day',
  'Winner gets featured on the homepage for a week!'
),
(
  'Tech Troubles Tuesday',
  'Share your best memes about technology fails and programming struggles.',
  'technology',
  CURRENT_DATE + INTERVAL '1 day',
  CURRENT_DATE + INTERVAL '2 days',
  'Top 3 memes get special badges!'
),
(
  'Wholesome Wednesday',
  'Spread some positivity with wholesome and uplifting memes.',
  'wholesome',
  CURRENT_DATE + INTERVAL '2 days',
  CURRENT_DATE + INTERVAL '3 days',
  'Community favorite gets 100 bonus points!'
);
