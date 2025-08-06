def xywh_to_xyxy(box):
    x1 = box['x'] - box['w'] / 2
    y1 = box['y'] - box['h'] / 2
    x2 = box['x'] + box['w'] / 2
    y2 = box['y'] + box['h'] / 2
    return x1, y1, x2, y2

def compute_iou(boxA, boxB):
    ax1, ay1, ax2, ay2 = xywh_to_xyxy(boxA)
    bx1, by1, bx2, by2 = xywh_to_xyxy(boxB)

    inter_x1 = max(ax1, bx1)
    inter_y1 = max(ay1, by1)
    inter_x2 = min(ax2, bx2)
    inter_y2 = min(ay2, by2)

    inter_area = max(0, inter_x2 - inter_x1) * max(0, inter_y2 - inter_y1)
    boxA_area = (ax2 - ax1) * (ay2 - ay1)
    boxB_area = (bx2 - bx1) * (by2 - by1)

    union_area = boxA_area + boxB_area - inter_area
    return inter_area / union_area if union_area != 0 else 0

def cross_class_nms(preds, class_a, class_b, iou_thresh=0.5):
    """
    Performs cross-class NMS between class_a and class_b.
    Updates the input predictions dictionary in-place.

    Args:
        preds (dict): Original predictions with class-wise boxes.
        class_a (str): First class name.
        class_b (str): Second class name.
        iou_thresh (float): IoU threshold to suppress overlapping boxes.

    Returns:
        dict: Updated predictions dictionary with boxes removed based on IoU + confidence.
    """
    if class_a not in preds or class_b not in preds:
        return preds  # Return unchanged if class not found

    a_boxes = preds[class_a]
    b_boxes = preds[class_b]

    removed_a = set()
    removed_b = set()

    for i, box_a in enumerate(a_boxes):
        for j, box_b in enumerate(b_boxes):
            iou = compute_iou(box_a, box_b)
            if iou > iou_thresh:
                if box_a['conf'] >= box_b['conf']:
                    removed_b.add(j)
                else:
                    removed_a.add(i)

    # Update the predictions in-place
    preds[class_a] = [box for i, box in enumerate(a_boxes) if i not in removed_a]
    preds[class_b] = [box for j, box in enumerate(b_boxes) if j not in removed_b]

    return preds
