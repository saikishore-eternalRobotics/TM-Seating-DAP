from ultralytics import YOLO
import cv2
import torch
import numpy as np


class Classifier:
    def __init__(self, model_path, device=None):
        """
        Initialize the classification model with Ultralytics.

        Args:
            model_path (str): Path to the trained YOLO classification model.
            device (str, optional): Device to use ('cuda' or 'cpu'). Auto-detects if None.
        """
        self.model = YOLO(model_path)  # Load the model
        blank_image = np.zeros((224, 224, 3), dtype=np.uint8)


        # Auto-detect device if not provided
        if device is None:
            device = "cuda" if torch.cuda.is_available() else "cpu"

        self.device = device
        self.model.to(self.device)  # Move model to specified device
        
        # Load class names from model
        self.class_names = self.model.names  # dict: {0: 'class1', 1: 'class2', ...}
        self.predict(blank_image)

    def predict(self, image, confidence_threshold=0.5):
        """
        Run inference and return the class with the highest confidence.

        Args:
            image: Input image (file path, NumPy array, or PIL Image).
            confidence_threshold (float): Minimum confidence score to return a prediction.

        Returns:
            dict: {'class_id': int, 'class_name': str, 'confidence': float} or None if below threshold.
        """
        results = self.model(image,conf=confidence_threshold,imgsz=224)  # Run inference

        if results and results[0].probs is not None:
            probs = results[0].probs.data  # Tensor of class probabilities
            top_class = torch.argmax(probs)
            confidence = probs[top_class].item()

            if confidence >= confidence_threshold:
                class_id = int(top_class)
                class_name = self.class_names[class_id]
                return {
                    "class_id": class_id,
                    "class_name": class_name,
                    "confidence": confidence
                }

        return None  # Return None if confidence is too low


if __name__ == "__main__":
    model_path = "/home/jay/Videos/classifier_training_segregation/runs/classify/train20/weights/best.pt"
    classifier = Classifier(model_path=model_path)
    image = cv2.imread("/home/jay/Videos/classifier_training_segregation/confusion/crop_3793154902997_224_1.png")
    result = classifier.predict(image=image)
    print(result)
