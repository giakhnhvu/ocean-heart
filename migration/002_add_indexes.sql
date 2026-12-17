CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions ( user_id, id DESC );
