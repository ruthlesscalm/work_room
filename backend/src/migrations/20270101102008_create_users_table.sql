CREATE TABLE IF NOT EXISTS app.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT users_username_len_chk
    CHECK (char_length(username) BETWEEN 3 AND 20),

    CONSTRAINT users_username_format_chk
    CHECK (username ~ '^[a-z][a-z0-9_]*$'),

    CONSTRAINT users_email_format_chk
    CHECK (email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'),

    CONSTRAINT users_role_chk
    CHECK (role IN ('user', 'admin'))
);

CREATE UNIQUE INDEX IF NOT EXISTS users_username_lower_uq
    ON app.users (lower(username));

CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_uq
    ON app.users (lower(email));
