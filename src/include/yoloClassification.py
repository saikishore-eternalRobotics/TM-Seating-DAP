from ultralytics import YOLO
import cv2

from ultralytics import YOLO
import torch

from ultralytics import YOLO
import torch

class Classifier:
    def __init__(self, model_path, device=None):
        """
        Initialize the classification model with Ultralytics.

        Args:
            model_path (str): Path to the trained YOLO classification model.
            device (str, optional): Device to use ('cuda' or 'cpu'). Auto-detects if None.
        """
        self.model = YOLO(model_path)  # Load the model

        # Auto-detect device if not provided
        if device is None:
            device = "cuda" if torch.cuda.is_available() else "cpu"

        self.device = device
        self.model.to(self.device)  # Move model to specified device

    def predict(self, image, confidence_threshold=0.5):
        """
        Run inference and return the class with the highest confidence.

        Args:
            image: Input image (file path, NumPy array, or PIL Image).
            confidence_threshold (float): Minimum confidence score to return a prediction.

        Returns:
            dict: {'class': top_class, 'confidence': confidence} or None if below threshold.
        """
        results = self.model(image)  # Run inference

        if results and results[0].probs is not None:
            probs = results[0].probs.data  # Convert Probs object to tensor
            top_class = torch.argmax(probs)  # Get the highest confidence class
            confidence = probs[top_class].item()  # Get confidence score

            if confidence >= confidence_threshold:
                return {"class": int(top_class), "confidence": confidence}

        return None  # Return None if confidence is too low



if __name__ == "__main__":

    model_path  = "/home/jay/Downloads/yolov8n_640_run/train/weights/best.pt"
    Classifer = Classifier(model_path=model_path)
    image = cv2.imread("/home/jay/Music/test/alc_sticker.png")
    result = Classifer.predict(image=image )
    print(result)

