import cv2
import numpy as np

def crop_between_boxes_custom(image, boxes):
    """
    Crops image regions between pairs of boxes, either horizontally or vertically aligned.
    Works with absolute (non-normalized) coordinates.

    Args:
        image (np.ndarray): Input image.
        boxes (list): List of dicts with 'x', 'y', 'w', 'h', 'conf'.

    Returns:
        List of cropped image regions (np.ndarray).
    """
    h_img, w_img = image.shape[:2]
    cropped_regions = []

    # Decide dominant orientation: horizontal or vertical
    ys = [b['y'] for b in boxes]
    xs = [b['x'] for b in boxes]

    vertical_range = max(ys) - min(ys)
    horizontal_range = max(xs) - min(xs)

    if vertical_range > horizontal_range:
        # Vertical stacking → sort by y
        boxes = sorted(boxes, key=lambda b: b['y'])
        for i in range(len(boxes) - 1):
            b1 = boxes[i]
            b2 = boxes[i + 1]

            cx = (b1['x'] + b2['x']) / 2
            cy = (b1['y'] + b2['y']) / 2
            w_crop = max(b1['w'], b2['w'])
            h_crop = abs(b2['y'] - b1['y'])

            x1 = int(cx - w_crop / 2)
            y1 = int(cy - h_crop / 2)
            x2 = int(cx + w_crop / 2)
            y2 = int(cy + h_crop / 2)
    else:
        # Horizontal stacking → sort by x
        boxes = sorted(boxes, key=lambda b: b['x'])
        for i in range(len(boxes) - 1):
            b1 = boxes[i]
            b2 = boxes[i + 1]

            cx = (b1['x'] + b2['x']) / 2
            cy = (b1['y'] + b2['y']) / 2
            w_crop = abs(b2['x'] - b1['x'])
            h_crop = max(b1['h'], b2['h'])

            x1 = int(cx - w_crop / 2)
            y1 = int(cy - h_crop / 2)
            x2 = int(cx + w_crop / 2)
            y2 = int(cy + h_crop / 2)

    # Clip to image boundary
            x1 = max(0, x1)
            y1 = max(0, y1)
            x2 = min(w_img, x2)
            y2 = min(h_img, y2)

            cropped = image[y1:y2, x1:x2]
            if cropped.size > 0:
                cropped_regions.append(cropped)

    return cropped_regions



if __name__ == "__main__":
    image = cv2.imread("/home/jayv/Documents/model_training/vguard/train/deployed_machine_data/images/0D6BYG98092398F0.png")
    # boxes = [
    #     {'x': 0.5385743459065755, 'y': 0.30920466670283564, 'w': 0.15699729919433594, 'h': 0.06097098456488715},
    #     {'x': 0.5391747792561848, 'y': 0.7252722846137153, 'w': 0.1450143814086914, 'h': 0.07059699164496527 },
    #     {'x': 0.5420151392618815, 'y': 0.7832063462999131, 'w': 0.14715490341186524, 'h': 0.05766025119357639,}
    # ]
    # 'sandwich':
    # boxes = [{'x': 0.5385743459065755, 'y': 0.30920466670283564, 'w': 0.15699729919433594, 'h': 0.06097098456488715, 'conf': 0.325525164604187}, {'x': 0.5391747792561848, 'y': 0.7252722846137153, 'w': 0.1450143814086914, 'h': 0.07059699164496527, 'conf': 0.6523378491401672}, {'x': 0.5420151392618815, 'y': 0.7832063462999131, 'w': 0.14715490341186524, 'h': 0.05766025119357639, 'conf': 0.7467939257621765}]
    boxes = [{'x': 1591.445068359375, 'y': 899.7332153320312, 'w': 79.53125, 'h': 226.6387939453125, 'conf': 0.751777172088623}, {'x': 1689.77197265625, 'y': 895.669921875, 'w': 81.302490234375, 'h': 218.011962890625, 'conf': 0.7392424941062927}, {'x': 1785.6112060546875, 'y': 898.1993408203125, 'w': 79.550537109375, 'h': 219.7921142578125, 'conf': 0.7825489044189453}, {'x': 2242.24560546875, 'y': 889.1151123046875, 'w': 79.1005859375, 'h': 235.977783203125, 'conf': 0.7936179637908936}, {'x': 2339.177001953125, 'y': 885.845947265625, 'w': 79.64599609375, 'h': 230.9351806640625, 'conf': 0.8052966594696045}, {'x': 2435.3642578125, 'y': 884.4171142578125, 'w': 75.990234375, 'h': 232.55621337890625, 'conf': 0.7735373973846436}]
    crops = crop_between_boxes_custom(image, boxes)
    print(len(crops))
    
    print(type(crops))

    # Save crops for inspection
    # for i, crop in enumerate(crops):
    #     cv2.imwrite(f"/home/jayv/Documents/model_training/vguard/train/crop_{i}.jpg", crop)
