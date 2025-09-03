# Intrusion Detection System (IDS)

A modern, full-stack Intrusion Detection System that uses machine learning to detect and classify network intrusions in real-time.

## Features

- Real-time network traffic analysis
- Machine learning-based intrusion detection
- Interactive 3D visualization of network traffic
- User authentication and role-based access control
- Comprehensive logging and reporting
- Containerized deployment with Docker

## Tech Stack

- **Backend**: FastAPI, Python 3.9+
- **Machine Learning**: Scikit-learn, TensorFlow
- **Database**: MongoDB
- **Frontend**: React, TailwindCSS, Three.js
- **Deployment**: Docker, Docker Compose

## Prerequisites

- Docker 20.10+
- Docker Compose 2.0+
- Python 3.9+ (for local development)
- Node.js 16+ (for frontend development)

## Quick Start

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/ids-project.git
   cd ids-project
   ```

2. Start the application:
   ```bash
   docker-compose up --build
   ```

3. Access the application:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

## Project Structure

```
ids-project/
├── backend/           # FastAPI backend
├── frontend/          # React frontend
├── dataset/           # Dataset and preprocessing scripts
├── docker/            # Docker configuration files
└── README.md          # This file
```

## Development

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment and install dependencies:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: .\venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. Run the development server:
   ```bash
   uvicorn main:app --reload
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
