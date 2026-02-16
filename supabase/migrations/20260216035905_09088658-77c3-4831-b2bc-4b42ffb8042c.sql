
-- Society account to track overall balance
CREATE TABLE public.society_account (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  balance NUMERIC NOT NULL DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.society_account ENABLE ROW LEVEL SECURITY;

-- Everyone can read the society account balance
CREATE POLICY "Anyone authenticated can view society account"
ON public.society_account FOR SELECT
USING (auth.uid() IS NOT NULL);

-- Only admins can update
CREATE POLICY "Admins can update society account"
ON public.society_account FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert society account"
ON public.society_account FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Insert a single row for the society balance
INSERT INTO public.society_account (balance) VALUES (0);

-- Ledger for all transactions
CREATE TABLE public.ledger (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  bill_id UUID REFERENCES public.bills(id),
  flat_id UUID REFERENCES public.flats(id),
  user_id UUID NOT NULL,
  amount NUMERIC NOT NULL,
  transaction_type TEXT NOT NULL DEFAULT 'credit',
  description TEXT,
  payment_method TEXT DEFAULT 'mock_gateway',
  payment_reference TEXT,
  status TEXT NOT NULL DEFAULT 'completed',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.ledger ENABLE ROW LEVEL SECURITY;

-- Users can see their own transactions
CREATE POLICY "Users can view own ledger entries"
ON public.ledger FOR SELECT
USING (auth.uid() = user_id);

-- Admins can see all
CREATE POLICY "Admins can view all ledger entries"
ON public.ledger FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Authenticated users can insert (for payments)
CREATE POLICY "Authenticated users can insert ledger entries"
ON public.ledger FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Admins can insert any ledger entry (for adjustments)
CREATE POLICY "Admins can insert any ledger entry"
ON public.ledger FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Admins can update ledger
CREATE POLICY "Admins can update ledger entries"
ON public.ledger FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

-- Admins can delete ledger
CREATE POLICY "Admins can delete ledger entries"
ON public.ledger FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));

-- Create index for performance
CREATE INDEX idx_ledger_user_id ON public.ledger(user_id);
CREATE INDEX idx_ledger_flat_id ON public.ledger(flat_id);
CREATE INDEX idx_ledger_created_at ON public.ledger(created_at DESC);
