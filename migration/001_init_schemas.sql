CREATE TABLE IF NOT EXISTS stats
(
    user_id BIGINT NOT NULL PRIMARY KEY,
    chat    BIGINT NOT NULL DEFAULT 0
        CHECK ( chat >= 0 ),
    voice   BIGINT NOT NULL DEFAULT 0
        CHECK ( voice >= 0 )
);

CREATE TABLE IF NOT EXISTS voice_prefs
(
    user_id BIGINT NOT NULL PRIMARY KEY,
    name    VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS valentine (
    user_id BIGINT NOT NULL PRIMARY KEY,
    choco   BIGINT NOT NULL DEFAULT 0
        CHECK ( choco >= 0 ),
    cacao   BIGINT NOT NULL DEFAULT 0
        CHECK ( cacao >= 0 ),
    milk    BIGINT NOT NULL DEFAULT 0
        CHECK ( milk >= 0 ),
    vanilla BIGINT NOT NULL DEFAULT 0
        CHECK ( vanilla >= 0 ),
    butter  BIGINT NOT NULL DEFAULT 0
        CHECK ( butter >= 0 ),
    sugar   BIGINT NOT NULL DEFAULT 0
        CHECK ( sugar >= 0 )
);

CREATE TABLE IF NOT EXISTS donations
(
    user_id BIGINT NOT NULL PRIMARY KEY,
    owo     BIGINT NOT NULL DEFAULT 0
        CHECK ( owo >= 0 ),
    vnd     BIGINT NOT NULL DEFAULT 0
        CHECK ( vnd >= 0 )
);

CREATE TABLE IF NOT EXISTS purchases (
     user_id BIGINT NOT NULL PRIMARY KEY,
     owo     BIGINT NOT NULL DEFAULT 0
         CHECK ( owo >= 0 ),
     vnd     BIGINT NOT NULL DEFAULT 0
         CHECK ( vnd >= 0 )
);

CREATE TABLE IF NOT EXISTS transactions
(
    id       BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id  BIGINT NOT NULL,
    category VARCHAR(8) NOT NULL
        CHECK ( category IN ( 'donation', 'purchase', 'refund' ) ),
    currency VARCHAR(3) NOT NULL
        CHECK ( currency IN ('owo', 'vnd') ),
    amount   BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
