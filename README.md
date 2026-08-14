# AI Business Discovery to POC

This project is a full-stack web application designed to intake scattered, messy client inputs (audio transcripts, screenshots, PDFs, WhatsApp exports, etc.), analyze them to understand the core business problems, design a software solution, and provide a working Proof of Concept (POC) for the proposed solution.

## Features Built

1. **Client Input Ingestion**: Supports uploading and processing multiple file types:
   - **Text & Documents**: `.txt`, `.pdf`, `.docx`
   - **Audio**: `.mp3`, `.wav`, `.m4a` (Processed via OpenAI Whisper for transcription)
   - **Images**: `.png`, `.jpg`, `.jpeg` (Processed via OpenAI Vision for UI/workflow analysis)
2. **Business Discovery AI**: Aggregates all processed inputs and uses structured AI to generate a comprehensive business analysis (identifying goals, pain points, requirements, and missing info).
3. **Solution Design AI**: Takes the business analysis and architects a practical software solution, defining User Roles, System Modules, Key Features (with priority mapping), Screens, and an End-to-End Workflow.
4. **Interactive POC (Order Management)**: A working feature that simulates taking natural-language customer messages, extracting structured order data (items, quantities, delivery dates) via AI, and managing the order lifecycle in a database.

## Technology Stack
- **Frontend**: Next.js, React, Tailwind CSS, Lucide Icons
- **Backend**: FastAPI (Python), SQLAlchemy (Async), Uvicorn
- **Database**: MySQL (Async integration)
- **AI Integration**: OpenAI API (`gpt-4o`, `whisper-1`, Structured Outputs via Pydantic)

## Prerequisites
- Node.js & npm
- Python 3.10+
- MySQL Database

## Getting Started

### 1. Database Setup
Ensure you have a MySQL database running. By default, the application connects to `mysql+aiomysql://root:password@localhost:3310/ai_business_discovery`. Update the `DATABASE_URL` in `backend/.env` if your credentials differ.

### 2. Backend Setup
Navigate to the backend directory, set up your virtual environment, and install dependencies:
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

**Configure Environment Variables**:
Rename `backend/.env.example` to `backend/.env` and add your OpenAI API Key:
```env
DATABASE_URL=mysql+aiomysql://root:password@localhost:3310/ai_business_discovery
OPENAI_API_KEY=your_actual_api_key_here
```

**Run Database Migrations**:
```bash
alembic upgrade head
```

**Start the Server**:
```bash
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup
Open a new terminal, navigate to the frontend directory, and install dependencies:
```bash
cd frontend
npm install
```

**Configure Environment Variables**:
Ensure the frontend knows where the backend is located.
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

**Start the Dev Server**:
```bash
npm run dev
```
Navigate to `http://localhost:3000` in your browser.

## Architectural Decisions

1. **Separation of Concerns**: Kept the UI strictly decoupled from the AI processing logic. FastAPI was chosen for the backend due to its native support for async operations, which is crucial for long-running AI API calls and database operations.
2. **Structured Outputs**: Instead of relying on prompt engineering to parse JSON strings, the backend utilizes OpenAI's `beta.chat.completions.parse` in conjunction with Pydantic models. This guarantees that the AI responses for the Business Analysis and Solution Design perfectly match the database schemas, eliminating parsing errors.
3. **Decoupled Input Processing**: Audio and image files are processed asynchronously on a per-file basis rather than holding up the entire project flow. This allows the user to upload massive audio files, wait for transcription, and only run the full Business Discovery once all pieces are ready.
