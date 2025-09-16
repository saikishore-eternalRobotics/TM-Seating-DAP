import cv2
import numpy as np
def segrigate_mark_point_in_half(cell, marking_points):
    """Segregate marking points into two groups based on the larger dimension of the cell.

    The cell is divided into two parts:
      - If width > height → divide into left and right halves.
      - If height >= width → divide into top and bottom halves.

    Args:
        cell (List[dict]): [{'x': float, 'y': float, 'w': float, 'h': float, 'conf': float}]
        marking_points (List[dict]): [{'x': float, 'y': float, 'w': float, 'h': float, 'conf': float}, ...]

    Returns:
        part_1 (List[dict]): marking points in part 1
        part_2 (List[dict]): marking points in part 2
    """
    if not cell or not marking_points:
        return [], []

    # Only first cell is used
    c = cell[0]
    cx, cy, cw, ch = c['x'], c['y'], c['w'], c['h']

    # Mid lines
    mid_x = cx + cw / 2
    mid_y = cy + ch / 2

    part_1, part_2 = [], []

    if cw > ch:
        # Divide into left & right
        for mp in marking_points:
            mp_center_x = mp['x'] + mp['w'] / 2
            if mp_center_x <= mid_x:
                part_1.append(mp)  # Left
            else:
                part_2.append(mp)  # Right
    else:
        # Divide into top & bottom
        for mp in marking_points:
            mp_center_y = mp['y'] + mp['h'] / 2
            if mp_center_y <= mid_y:
                part_1.append(mp)  # Top
            else:
                part_2.append(mp)  # Bottom

    return part_1, part_2
def removeLowConfAndSmallSizeMarking(part):
    """Select the best marking point:
       - First by highest confidence
       - If confidence is the same, choose the one with larger size (w*h)

    Args:
        part (List[Dict]): [{'x': float, 'y': float, 'w': float, 'h': float, 'conf': float}, ...]

    Returns:
        Dict: Best marking point {'x': float, 'y': float, 'w': float, 'h': float, 'conf': float}
              or None if part is empty
    """
    if not part:
        return None

    # Sort by confidence first, then by area (descending order)
    best = sorted(
        part,
        key=lambda mp: (mp['conf'], mp['w'] * mp['h']),
        reverse=True
    )[0]

    return best
    

def remove_extra_marking(detections_cell ):
    """delete extra marking point in cell 
        First divide the cell into two parts (divide by the coordintate of cell ( x(center), y(center), w (width ), h(height)))
        then take marking points which have high threshold if the threshold is same 
        then keep the marking point which have the big size  

    Args:
        detections_cell (Dic): detection_cell will contation the object detected in one cell  {'pair_cell': [{'x': 1909.1810302734375, 'y': 993.843505859375, 'w': 1952.213134765625, 'h': 1814.87841796875, 'conf': 0.9495019912719727}], 
                                                                                                'sub_cell': [{'x': 1927.43115234375, 'y': 634.1290283203125, 'w': 606.9219970703125, 'h': 441.84844970703125, 'conf': 0.8908731937408447}], 
                                                                                                'cell': [{'x': 1939.931396484375, 'y': 558.0762939453125, 'w': 1826.1416015625, 'h': 917.2868041992188, 'conf': 0.809654712677002}], 
                                                                                                'marking_point': [{'x': 2727.755859375, 'y': 658.444091796875, 'w': 154.3466796875, 'h': 152.766357421875, 'conf': 0.8749157190322876}]}

    """
    
    
    part_1 , part_2 =  segrigate_mark_point_in_half( detections_cell.get("cell",[]),detections_cell.get("marking_point",[]))
    
    best_part_1 = removeLowConfAndSmallSizeMarking(part_1)
    best_part_2 = removeLowConfAndSmallSizeMarking(part_2)
    if best_part_1 is None:
        detections_cell["marking_point"] = [best_part_2]
    elif best_part_2 is None:
        detections_cell["marking_point"] = [best_part_1]
    elif best_part_1 is None and best_part_2 is None:
         pass
    else:
        detections_cell["marking_point"] = [best_part_1,best_part_2]
    
    return detections_cell
    
    
if __name__ == "__main__":
    
    detection_cell = {'pair_cell': [{'x': 1909.1810302734375, 'y': 993.843505859375, 'w': 1952.213134765625, 'h': 1814.87841796875, 'conf': 0.9495019912719727}], 
                                                                                                'sub_cell': [{'x': 1927.43115234375, 'y': 634.1290283203125, 'w': 606.9219970703125, 'h': 441.84844970703125, 'conf': 0.8908731937408447}], 
                                                                                                'cell': [{'x': 1939.931396484375, 'y': 558.0762939453125, 'w': 1826.1416015625, 'h': 917.2868041992188, 'conf': 0.809654712677002}], 
                                                                                                'marking_point': [{'x': 2727.755859375, 'y': 658.444091796875, 'w': 154.3466796875, 'h': 152.766357421875, 'conf': 0.8749157190322876}]}
    result = remove_extra_marking(detection_cell)
    print(result)