# TaskFlow – Project Management App

A Trello-inspired project management application where users can organize work using boards, lists, and cards. It supports drag-and-drop functionality and role-based access control.

## Features

- User authentication (Sign up, Login, Logout).
- Create and manage boards.
- Create lists and cards within boards.
- Drag and drop cards between lists.
- Persistent data storage using Supabase.
- Role-based access control:
  - **Owner:** Full board management and member management.
  - **Member:** Can create and manage lists and cards.
  - **Viewer:** Can view board content but cannot modify it.
- Add existing registered users to a board using their email address.
- Database-level permissions using PostgreSQL Row Level Security (RLS).

## Tech Stack

- React
- Vite
- React Router
- Supabase
- PostgreSQL
- Supabase Authentication
- PostgreSQL Row Level Security (RLS)

## Live Demo

https://trello-board-xi.vercel.app/

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/aditi-8740/Trello_Board
cd taskflow
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Get these values from your Supabase project settings.

### 4. Run the development server

```bash
npm run dev
```

Open the local URL shown in your terminal.

## Access Control

TaskFlow uses role-based permissions enforced at the database level through PostgreSQL RLS policies.

Frontend restrictions improve the user experience, while RLS ensures unauthorized users cannot perform restricted database operations.

## Author

Aditi Sharma