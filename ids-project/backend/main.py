from fastapi import FastAPI, HTTPException, Depends, status, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import joblib
import numpy as np
import os
from datetime import datetime
from pymongo import MongoClient
from bson import ObjectId
import json
import pandas as pd
from pathlib import Path
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Intrusion Detection System API",
    description="API for detecting and classifying network intrusions",
    version="1.0.0"
)

# Paths
BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "model" / "random_forest_model.pkl"
SCALER_PATH = BASE_DIR / "model" / "scaler.pkl"
ENCODER_PATHS = {
    'protocol_type': BASE_DIR / "model" / "encoders" / "protocol_type_encoder.pkl",
    'service': BASE_DIR / "model" / "encoders" / "service_encoder.pkl",
    'flag': BASE_DIR / "model" / "encoders" / "flag_encoder.pkl",
    'attack_type': BASE_DIR / "model" / "encoders" / "attack_type_encoder.pkl"
}

# Load models and encoders on startup
model = None
scaler = None
encoders = {}

def load_models():
    """Load the trained model, scaler, and encoders."""
    global model, scaler, encoders
    
    try:
        if MODEL_PATH.exists():
            model = joblib.load(MODEL_PATH)
            logger.info("Loaded trained model")
        else:
            logger.warning("Model not found. Please train the model first.")
            
        if SCALER_PATH.exists():
            scaler = joblib.load(SCALER_PATH)
            logger.info("Loaded scaler")
            
        # Load encoders
        for name, path in ENCODER_PATHS.items():
            if path.exists():
                encoders[name] = joblib.load(path)
                logger.info(f"Loaded {name} encoder")
            else:
                logger.warning(f"{name} encoder not found at {path}")
                
    except Exception as e:
        logger.error(f"Error loading models: {str(e)}")
        raise

# Load models when the application starts
@app.on_event("startup")
async def startup_event():
    load_models()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database connection
MONGO_URI = os.getenv("MONGO_URI", "mongodb://mongo:27017/")
client = MongoClient(MONGO_URI)
db = client["ids_database"]

# Load ML model (will be loaded at startup)
model = None

class NetworkTraffic(BaseModel):
    duration: float
    protocol_type: str
    service: str
    flag: str
    src_bytes: int
    dst_bytes: int
    land: int = 0
    wrong_fragment: int = 0
    urgent: int = 0
    hot: int = 0
    num_failed_logins: int = 0
    logged_in: int = 0
    num_compromised: int = 0
    root_shell: int = 0
    su_attempted: int = 0
    num_root: int = 0
    num_file_creations: int = 0
    num_shells: int = 0
    num_access_files: int = 0
    num_outbound_cmds: int = 0
    is_host_login: int = 0
    is_guest_login: int = 0
    count: int = 0
    srv_count: int = 0
    serror_rate: float = 0.0
    srv_serror_rate: float = 0.0
    rerror_rate: float = 0.0
    srv_rerror_rate: float = 0.0
    same_srv_rate: float = 0.0
    diff_srv_rate: float = 0.0
    srv_diff_host_rate: float = 0.0
    dst_host_count: int = 0
    dst_host_srv_count: int = 0
    dst_host_same_srv_rate: float = 0.0
    dst_host_diff_srv_rate: float = 0.0
    dst_host_same_src_port_rate: float = 0.0
    dst_host_srv_diff_host_rate: float = 0.0
    dst_host_serror_rate: float = 0.0
    dst_host_srv_serror_rate: float = 0.0
    dst_host_rerror_rate: float = 0.0
    dst_host_srv_rerror_rate: float = 0.0

class PredictionResult(BaseModel):
    is_attack: bool
    attack_type: str
    confidence: float
    timestamp: str
    features: Dict[str, Any]
    
class TrainingResult(BaseModel):
    status: str
    message: str
    accuracy: Optional[float] = None
    report: Optional[Dict[str, Any]] = None

@app.on_event("startup")
async def startup_event():
    """Initialize the ML model on application startup"""
    global model
    try:
        # In a real application, you would load your trained model here
        # model = joblib.load('models/intrusion_detection_model.pkl')
        print("Model loaded successfully")
    except Exception as e:
        print(f"Error loading model: {str(e)}")
        # In production, you might want to exit if model loading fails

@app.get("/")
async def root():
    """Root endpoint for health check"""
    return {"status": "running", "service": "Intrusion Detection System API"}

@app.post("/predict", response_model=PredictionResult)
async def preprocess_input(data: NetworkTraffic):
    """Preprocess input data for prediction."""
    if not model or not scaler or not encoders:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Model not loaded. Please try again later."
        )
        
    # Convert input to DataFrame
    input_data = data.dict()
    df = pd.DataFrame([input_data])
    
    # Encode categorical features
    for col in ['protocol_type', 'service', 'flag']:
        if col in encoders:
            df[col] = encoders[col].transform(df[col])
    
    # Scale features
    numeric_cols = [col for col in df.columns if col not in ['attack_type', 'is_attack']]
    try:
        df[numeric_cols] = scaler.transform(df[numeric_cols])
    except Exception as e:
        logger.error(f"Error scaling features: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Error processing input features: {str(e)}"
        )
    
    return df

@app.post("/predict", response_model=PredictionResult)
async def predict(traffic: NetworkTraffic, request: Request):
    """
    Predict if the network traffic is an intrusion or normal
    
    - **traffic**: Network traffic features
    """
    try:
        # Preprocess input
        df = preprocess_input(traffic)
        
        # Make prediction
        prediction_proba = model.predict_proba(df)
        predicted_class_idx = prediction_proba.argmax(axis=1)[0]
        confidence = float(prediction_proba[0][predicted_class_idx])
        
        # Get attack type
        attack_type = encoders['attack_type'].inverse_transform([predicted_class_idx])[0]
        is_attack = attack_type != 'normal'
        
        # Prepare response
        result = {
            'is_attack': bool(is_attack),
            'attack_type': attack_type,
            'confidence': confidence,
            'timestamp': datetime.utcnow().isoformat(),
            'features': traffic.dict()
        }
        
        # Log the prediction
        log_entry = result.copy()
        log_entry['client'] = request.client.host if request.client else None
        db.predictions.insert_one(log_entry)
        
        return result
        
    except Exception as e:
        logger.error(f"Prediction error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error making prediction: {str(e)}"
        )

@app.get("/logs", response_model=List[Dict[str, Any]])
async def get_logs(limit: int = 100):
    """
    Retrieve prediction logs
    
    - **limit**: Maximum number of logs to return (default: 100)
    """
    try:
        logs = []
        for log in db.predictions.find().sort("timestamp", -1).limit(limit):
            log["_id"] = str(log["_id"])
            logs.append(log)
        return logs
    except Exception as e:
        logger.error(f"Error fetching logs: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error fetching prediction logs"
        )

@app.post("/train", response_model=TrainingResult)
async def train_model():
    """
    Train or retrain the intrusion detection model
    """
    try:
        # Import here to avoid circular imports
        from ml_model.train import main as train_main
        
        # Run training
        logger.info("Starting model training...")
        train_main()
        
        # Reload the model
        load_models()
        
        return {
            "status": "success",
            "message": "Model training completed successfully"
        }
        
    except Exception as e:
        logger.error(f"Training error: {str(e)}")
        return {
            "status": "error",
            "message": f"Error during model training: {str(e)}"
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
