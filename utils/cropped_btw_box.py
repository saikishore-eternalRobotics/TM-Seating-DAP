import cv2
import numpy as np

def crop_between_boxes_custom(image, boxes):
    """
    Crops image regions between pairs of boxes based on center distance and max width.

    Args:
        image (np.ndarray): Original image.
        boxes (list): List of normalized boxes with x, y, w, h, conf.

    Returns:
        List of cropped regions (np.ndarray).
    """
    h_img, w_img = image.shape[:2]

    # Sort boxes by vertical position (y)
    boxes = sorted(boxes, key=lambda b: b['y'])
    cropped_regions = []

    for i in range(len(boxes) - 1):
        b1 = boxes[i]
        b2 = boxes[i + 1]

        # Center of the crop
        cx = (b1['x'] + b2['x']) / 2
        cy = (b1['y'] + b2['y']) / 2

        # Width = max of the two boxes' widths
        w_crop = max(b1['w'], b2['w'])

        # Height = vertical distance between centers
        h_crop = abs(b2['y'] - b1['y'])

        # Convert to absolute coordinates
        x1 = int((cx - w_crop / 2) * w_img)
        y1 = int((cy - h_crop / 2) * h_img)
        x2 = int((cx + w_crop / 2) * w_img)
        y2 = int((cy + h_crop / 2) * h_img)

        # Clip coordinates to image boundaries
        x1 = max(0, x1)
        y1 = max(0, y1)
        x2 = min(w_img, x2)
        y2 = min(h_img, y2)

        # Crop region
        cropped = image[y1:y2, x1:x2]
        if cropped.size > 0:
            cropped_regions.append(cropped)

    return cropped_regions


if __name__ == "__main__":
    image = cv2.imread("/home/jay/Documents/Vguard/DemoImage/horizontal/NG/camera_1/TRNWXM97C66DE97E.png")
    # boxes = [
    #     {'x': 0.5385743459065755, 'y': 0.30920466670283564, 'w': 0.15699729919433594, 'h': 0.06097098456488715},
    #     {'x': 0.5391747792561848, 'y': 0.7252722846137153, 'w': 0.1450143814086914, 'h': 0.07059699164496527 },
    #     {'x': 0.5420151392618815, 'y': 0.7832063462999131, 'w': 0.14715490341186524, 'h': 0.05766025119357639,}
    # ]
    # 'sandwich':
    boxes = [{'x': 0.5385743459065755, 'y': 0.30920466670283564, 'w': 0.15699729919433594, 'h': 0.06097098456488715, 'conf': 0.325525164604187}, {'x': 0.5391747792561848, 'y': 0.7252722846137153, 'w': 0.1450143814086914, 'h': 0.07059699164496527, 'conf': 0.6523378491401672}, {'x': 0.5420151392618815, 'y': 0.7832063462999131, 'w': 0.14715490341186524, 'h': 0.05766025119357639, 'conf': 0.7467939257621765}]

    crops = crop_between_boxes_custom(image, boxes)

    # Save crops for inspection
    for i, crop in enumerate(crops):
        cv2.imwrite(f"crop_{i}.jpg", crop)
