from ultralytics.utils.plotting import Annotator

def plotFunction(results):
    
# Run inference
    # results = model(img)

    # Get the first result
    result = results[0]

    # Classes you want to exclude
    exclude_classes = [0, 4]

    # Filter out unwanted boxes
    keep_indices = [i for i, c in enumerate(result.boxes.cls) if int(c) not in exclude_classes]

    # Create a new results object with only the filtered boxes
    filtered_result = result.new(boxes=result.boxes[keep_indices])

    # Plot only the filtered boxes
    filtered_img = filtered_result.plot()
    # frame = results[0].orig_img.copy()
    # boxes = results[0].boxes
    # classes_to_exclude = [0, 4]  # example: exclude class IDs 2 and 3

    # # Create annotator
    # annotator = Annotator(frame)

    # for box in boxes:
    #     class_id = int(box.cls[0])
    #     if class_id in classes_to_exclude:
    #         continue

    #     xyxy = box.xyxy[0].cpu().numpy()
    #     conf = float(box.conf[0])
    #     label = f"{results[0].names[class_id]} {conf:.2f}"
    #     annotator.box_label(xyxy, label, color=(255, 0, 0))  # color optional

    # # Get final plotted image
    # annotated_img = annotator.result()
    return filtered_img