-- Function to calculate and update user total scores
CREATE OR REPLACE FUNCTION public.calculate_user_score(user_id_param UUID)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
  meme_score INTEGER := 0;
  vote_score INTEGER := 0;
  challenge_score INTEGER := 0;
  total INTEGER := 0;
BEGIN
  -- Calculate score from memes (sum of all vote counts)
  SELECT COALESCE(SUM(vote_count), 0) INTO meme_score
  FROM public.memes
  WHERE user_id = user_id_param;
  
  -- Calculate score from voting activity (1 point per vote cast)
  SELECT COALESCE(COUNT(*), 0) INTO vote_score
  FROM public.votes
  WHERE user_id = user_id_param;
  
  -- Calculate bonus score for challenge participation (10 points per challenge entry)
  SELECT COALESCE(COUNT(*) * 10, 0) INTO challenge_score
  FROM public.memes
  WHERE user_id = user_id_param AND challenge_id IS NOT NULL;
  
  total := meme_score + vote_score + challenge_score;
  
  -- Update user's total score
  UPDATE public.profiles
  SET total_score = total
  WHERE id = user_id_param;
  
  RETURN total;
END;
$$;

-- Function to update all user scores
CREATE OR REPLACE FUNCTION public.update_all_user_scores()
RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
  user_record RECORD;
BEGIN
  FOR user_record IN SELECT id FROM public.profiles LOOP
    PERFORM public.calculate_user_score(user_record.id);
  END LOOP;
END;
$$;

-- Trigger function to update user score when memes get votes
CREATE OR REPLACE FUNCTION public.update_user_score_on_vote()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  meme_owner_id UUID;
  voter_id UUID;
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Get meme owner and voter
    SELECT user_id INTO meme_owner_id FROM public.memes WHERE id = NEW.meme_id;
    voter_id := NEW.user_id;
    
    -- Update meme owner's score
    PERFORM public.calculate_user_score(meme_owner_id);
    
    -- Update voter's score (for voting activity)
    PERFORM public.calculate_user_score(voter_id);
    
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    -- Get meme owner and voter
    SELECT user_id INTO meme_owner_id FROM public.memes WHERE id = NEW.meme_id;
    voter_id := NEW.user_id;
    
    -- Update both scores
    PERFORM public.calculate_user_score(meme_owner_id);
    PERFORM public.calculate_user_score(voter_id);
    
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    -- Get meme owner and voter
    SELECT user_id INTO meme_owner_id FROM public.memes WHERE id = OLD.meme_id;
    voter_id := OLD.user_id;
    
    -- Update both scores
    PERFORM public.calculate_user_score(meme_owner_id);
    PERFORM public.calculate_user_score(voter_id);
    
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$$;

-- Create trigger to update scores on vote changes
DROP TRIGGER IF EXISTS update_user_scores_on_vote ON public.votes;
CREATE TRIGGER update_user_scores_on_vote
  AFTER INSERT OR UPDATE OR DELETE ON public.votes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_user_score_on_vote();

-- Update all existing user scores
SELECT public.update_all_user_scores();
