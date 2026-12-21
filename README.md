# Murmur

A small message board where posts are anonymous unless you are a member. Built as the **Members Only** project from The Odin Project.

Anyone can read the messages, but only members can see who wrote them and like them. Visitors and non-members see every author as `Anonymous`.

# Live view

- Access: [Live view](https://members-only-dzd4.onrender.com/)

## Features

- Sign up, log in and log out 
- Post new messages 
- Join membership with a secret key to reveal authors and unlock likes
- Like and unlike messages 
- Sort messages by newest, oldest, most liked or least liked
- Dark and light theme, remembered in the browser

## Tech stack

- Node.js and Express 5
- EJS templates
- PostgreSQL (`pg`)
- Passport (`passport-local`), `express-session`, `bcryptjs`
- `express-validator`
- Plain CSS and a little vanilla JavaScript

## Getting started

### 1. Install

```bash
git clone <your-repo-url>
cd <your-repo-folder>
npm install
```

### 2. Create the database

Create a PostgreSQL database and run the following SQL:

```sql
CREATE TABLE users (
  id         SERIAL PRIMARY KEY,
  username   TEXT NOT NULL UNIQUE,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL UNIQUE,
  password   TEXT NOT NULL,
  membership TEXT NOT NULL DEFAULT 'common'
);

CREATE TABLE message (
  id          SERIAL PRIMARY KEY,
  title       TEXT NOT NULL,
  content     TEXT NOT NULL,
  date_posted TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE message_likes (
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message_id INTEGER NOT NULL REFERENCES message(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, message_id)
);
```

### 3. Set the environment variables

Create a `.env` file in the project root:

```
DATABASE_URL=postgresql://user:password@localhost:5432/your_database
SESSION_SECRET=a-long-random-string
MEMBERSHIP_SECRET=the-key-users-must-enter-to-become-members
PORT=3000
```


### 4. Run

```bash
npm start
```

Then open http://localhost:3000.
