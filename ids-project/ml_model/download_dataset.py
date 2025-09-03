import os
import urllib.request
import zipfile

def download_file(url, filename):
    """Download a file from URL to the specified filename."""
    print(f"Downloading {filename}...")
    urllib.request.urlretrieve(url, filename)
    print(f"Downloaded {filename}")

def extract_zip(zip_path, extract_to):
    """Extract a zip file to the specified directory."""
    print(f"Extracting {zip_path}...")
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall(extract_to)
    print(f"Extracted to {extract_to}")

def setup_directories():
    """Create necessary directories for the project."""
    dirs = [
        "../dataset/NSL-KDD",
        "../backend/model/encoders",
        "../backend/static"
    ]
    
    for dir_path in dirs:
        os.makedirs(dir_path, exist_ok=True)
        print(f"Created directory: {dir_path}")

def main():
    print("Setting up project directories...")
    setup_directories()
    
    # Note: The NSL-KDD dataset requires manual download from:
    # https://www.unb.ca/cic/datasets/nslkdd-dataset.html
    # Please download the following files and place them in the dataset/NSL-KDD directory:
    # - KDDTrain+.txt
    # - KDDTest+.txt
    # - KDDTrain+_20Percent.txt
    # - KDDTest-21.txt
    
    print("\nPlease download the NSL-KDD dataset manually from:")
    print("https://www.unb.ca/cic/datasets/nslkdd-dataset.html")
    print("\nPlace the following files in the dataset/NSL-KDD directory:")
    print("- KDDTrain+.txt")
    print("- KDDTest+.txt")
    print("- KDDTrain+_20Percent.txt (optional)")
    print("- KDDTest-21.txt (optional)")

if __name__ == "__main__":
    main()
