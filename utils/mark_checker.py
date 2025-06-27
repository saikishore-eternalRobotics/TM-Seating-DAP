def check_marking_point(mark_detection,threshold=400):
    """Check the marking point detection.

    Args:
        mark_detection (list): List of marking point detections from different cameras.

    Returns:
        bool: True if all marking points are detected, False otherwise.
    """
    if False:
        key = "x"
    else:
        key = "y"
        
    overall_result = True
    flattened = [item for sublist in mark_detection for item in sublist]
    
    for i in range(0,6,2):
        if key == "x":
            if flattened[i].get(key) > flattened[i+1].get(key):
                (flattened[i],flattened[i+1]) = (flattened[i+1],flattened[i])
        else:
            if flattened[i].get(key) < flattened[i+1].get(key):
                (flattened[i],flattened[i+1]) = (flattened[i+1],flattened[i])
            
 
    cell = []
    camera = []
    
    for i in range(len(flattened)-1):
        if  abs(flattened[i].get(key, 0) - flattened[i+1].get(key, 0)) > threshold:
            overall_result &= True
        else:
            overall_result &= False
            cell.append(i+1)
            cell.append(i+2)
             
            if i ==0 :
                camera.append("camera_1")
            if i == 1 :
                camera.append("camera_2")
                camera.append("camera_1")
                
            if i == 2 :
                
                camera.append("camera_2")
                
            if i == 3 :
                camera.append("camera_2")
                camera.append("camera_3")
                
            if i == 4 :
                camera.append("camera_3")
                
    camera = list(set(camera))
    cell = list(set(cell))
                        
    return overall_result,{"camera": camera, "cell":cell}


if __name__ == "__main__":
    
    markpoint_list = [ 
                      [{'x': 787.0512084960938, 'y': 909.9625244140625, 'w': 71.314453125, 'h': 38.60888671875, 'conf': 0.8963034749031067}],
                      [{'x': 1149.5614013671875, 'y': 286.3224792480469, 'w': 70.78857421875, 'h': 48.76019287109375, 'conf': 0.9149807691574097}],
                      [{'x': 787.0512084960938, 'y': 909.9625244140625, 'w': 71.314453125, 'h': 38.60888671875, 'conf': 0.8963034749031067}], 
                      [{'x': 1149.5614013671875, 'y': 286.3224792480469, 'w': 70.78857421875, 'h': 48.76019287109375, 'conf': 0.9149807691574097}],
                      [{'x': 787.0512084960938, 'y': 909.9625244140625, 'w': 71.314453125, 'h': 38.60888671875, 'conf': 0.8963034749031067}], 
                      [{'x': 1149.5614013671875, 'y': 286.3224792480469, 'w': 70.78857421875, 'h': 48.76019287109375, 'conf': 0.9149807691574097}]]
    markpoint_list = [ 
                      [{'x': 1149.5614013671875, 'y': 286.3224792480469, 'w': 70.78857421875, 'h': 48.76019287109375, 'conf': 0.9149807691574097}],
                      [{'x': 787.0512084960938, 'y': 909.9625244140625, 'w': 71.314453125, 'h': 38.60888671875, 'conf': 0.8963034749031067}],
                      [{'x': 1149.5614013671875, 'y': 286.3224792480469, 'w': 70.78857421875, 'h': 48.76019287109375, 'conf': 0.9149807691574097}],
                      [{'x': 787.0512084960938, 'y': 909.9625244140625, 'w': 71.314453125, 'h': 38.60888671875, 'conf': 0.8963034749031067}], 
                      [{'x': 1149.5614013671875, 'y': 286.3224792480469, 'w': 70.78857421875, 'h': 48.76019287109375, 'conf': 0.9149807691574097}],
                      [{'x': 787.0512084960938, 'y': 909.9625244140625, 'w': 71.314453125, 'h': 38.60888671875, 'conf': 0.8963034749031067}]]
    result = check_marking_point(markpoint_list)
    print(result)
    print(909-286)
    