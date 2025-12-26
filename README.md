# Mental Health & Well-being Surveillance System

## Project Overview
This project is a full-stack web application designed to monitor children's mental health. It connects Parents, Teachers, and Counselors to track assessments, appointments, and communicate in real-time.

## Tech Stack
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose), PostgreSQL
- **Real-time**: Socket.IO
- **Frontend**: HTML5, CSS3, Vanilla JS
- **Core Modules**: fs, streams, zlib, events, crypto

## Prerequisites
- Node.js (v14+)
- MongoDB (Running on localhost:27017)
- PostgreSQL (Running on localhost:5432)

## Installation
1. **Navigate to project folder**:
   ```bash
   cd project
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Database Setup**:
   - Ensure MongoDB is running.
   - Ensure PostgreSQL is running and create a database named `mental_health_pg_db`.
   - Run the SQL script in `src/models/schema.sql` to create tables.
     ```bash
     psql -U postgres -d mental_health_pg_db -f src/models/schema.sql
     ```
4. **Environment Variables**:
   - Rename `.env.example` to `.env` and update credentials if necessary.

## Running the Project
```bash
npm start
```
- Server will start at `http://localhost:3000`.

## How to Use
1. **Register**: Go to `http://localhost:3000/login.html` and register as a **Parent**.
2. **Dashboard**: Login to see the dashboard.
   - **Add Child**: Create a profile for your child.
   - **Assessment**: Click "Take Assessment" to simulate a test.
   - **Reports**: Click "Download Report" to test `zlib` compression.
3. **Counselor Flow**: Register another user as **Counselor**.
   - **Appointments**: Book an appointment as Parent, confirm as Counselor.
   - **Chat**: Open Chat in two different browsers/tabs to test real-time messaging using User IDs.

## Folder Structure
- `src/server.js`: Main application entry.
- `src/controllers`: Business logic.
- `src/models`: Database schemas.
- `public`: Frontend files.

## Syllabus Mapping
- **Node.js/Express**: Used for all API routes.
- **FS/Streams/Zlib**: Implemented in `/api/assessments/export/:id`.
- **EventEmitter**: Used for logging assessment submissions.
- **Socket.IO**: Used for the Chat feature.
