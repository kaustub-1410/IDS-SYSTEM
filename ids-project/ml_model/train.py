import os
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score
import joblib
import urllib.request
import zipfile

# Constants
DATASET_URL = "https://www.unb.ca/cic/datasets/nslkdd-dataset.html"
DATASET_PATH = "../dataset/NSL-KDD"
MODEL_PATH = "../backend/model/random_forest_model.pkl"
SCALER_PATH = "../backend/model/scaler.pkl"
ENCODER_PATHS = {
    'protocol_type': '../backend/model/encoders/protocol_type_encoder.pkl',
    'service': '../backend/model/encoders/service_encoder.pkl',
    'flag': '../backend/model/encoders/flag_encoder.pkl',
    'attack_type': '../backend/model/encoders/attack_type_encoder.pkl'
}

def download_dataset():
    """Download and extract the NSL-KDD dataset."""
    os.makedirs(DATASET_PATH, exist_ok=True)
    # Note: You'll need to manually download the dataset from the URL above
    # and place it in the dataset folder due to the website's structure
    pass

def load_data():
    """Load and preprocess the NSL-KDD dataset."""
    # Load training and test data
    columns = [
        'duration', 'protocol_type', 'service', 'flag', 'src_bytes', 'dst_bytes',
        'land', 'wrong_fragment', 'urgent', 'hot', 'num_failed_logins',
        'logged_in', 'num_compromised', 'root_shell', 'su_attempted', 'num_root',
        'num_file_creations', 'num_shells', 'num_access_files', 'num_outbound_cmds',
        'is_host_login', 'is_guest_login', 'count', 'srv_count', 'serror_rate',
        'srv_serror_rate', 'rerror_rate', 'srv_rerror_rate', 'same_srv_rate',
        'diff_srv_rate', 'srv_diff_host_rate', 'dst_host_count', 'dst_host_srv_count',
        'dst_host_same_srv_rate', 'dst_host_diff_srv_rate', 'dst_host_same_src_port_rate',
        'dst_host_srv_diff_host_rate', 'dst_host_serror_rate', 'dst_host_srv_serror_rate',
        'dst_host_rerror_rate', 'dst_host_srv_rerror_rate', 'attack_type', 'difficulty'
    ]
    
    train_df = pd.read_csv(f"{DATASET_PATH}/KDDTrain+.txt", header=None, names=columns)
    test_df = pd.read_csv(f"{DATASET_PATH}/KDDTest+.txt", header=None, names=columns)
    
    return train_df, test_df

def preprocess_data(df):
    """Preprocess the dataset."""
    # Create binary classification (normal vs attack)
    df['is_attack'] = df['attack_type'].apply(lambda x: 0 if x == 'normal' else 1)
    
    # Select features
    categorical_cols = ['protocol_type', 'service', 'flag']
    numeric_cols = [col for col in df.columns if col not in categorical_cols + ['attack_type', 'difficulty', 'is_attack']]
    
    # Encode categorical features
    encoders = {}
    for col in categorical_cols:
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col])
        encoders[col] = le
    
    # Encode target variable
    attack_le = LabelEncoder()
    df['attack_type_encoded'] = attack_le.fit_transform(df['attack_type'])
    encoders['attack_type'] = attack_le
    
    # Scale numeric features
    scaler = StandardScaler()
    df[numeric_cols] = scaler.fit_transform(df[numeric_cols])
    
    return df, encoders, scaler

def train_model(X_train, y_train):
    """Train a Random Forest classifier."""
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=20,
        random_state=42,
        n_jobs=-1,
        verbose=1
    )
    model.fit(X_train, y_train)
    return model

def evaluate_model(model, X_test, y_test):
    """Evaluate the model and print metrics."""
    y_pred = model.predict(X_test)
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))
    print("\nAccuracy:", accuracy_score(y_test, y_pred))

def save_artifacts(model, scaler, encoders):
    """Save the trained model, scaler, and encoders."""
    os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
    os.makedirs(os.path.dirname(ENCODER_PATHS['protocol_type']), exist_ok=True)
    
    # Save model and scaler
    joblib.dump(model, MODEL_PATH)
    joblib.dump(scaler, SCALER_PATH)
    
    # Save encoders
    for name, encoder in encoders.items():
        joblib.dump(encoder, ENCODER_PATHS[name])

def main():
    print("Loading and preprocessing data...")
    train_df, test_df = load_data()
    
    print("\nPreprocessing training data...")
    train_df, encoders, scaler = preprocess_data(train_df)
    
    # Prepare features and target
    feature_cols = [col for col in train_df.columns if col not in ['attack_type', 'difficulty', 'is_attack', 'attack_type_encoded']]
    X_train = train_df[feature_cols]
    y_train = train_df['attack_type_encoded']
    
    print("\nTraining model...")
    model = train_model(X_train, y_train)
    
    print("\nEvaluating on test set...")
    test_df, _, _ = preprocess_data(test_df)
    X_test = test_df[feature_cols]
    y_test = test_df['attack_type_encoded']
    evaluate_model(model, X_test, y_test)
    
    print("\nSaving artifacts...")
    save_artifacts(model, scaler, encoders)
    print("\nTraining complete! Model and artifacts saved.")

if __name__ == "__main__":
    main()
