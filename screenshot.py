import requests
from requests.auth import HTTPDigestAuth
import cv2
import numpy as np
import time
start = time.time()

url = "http://192.168.1.13:85/images/snapshot.jpg"
response = requests.get(url, auth=HTTPDigestAuth('admin', 'Admin#123'))
print(type(response.content))
img_array = np.frombuffer(response.content, np.uint8)
image_cv2 = cv2.imdecode(img_array, cv2.IMREAD_COLOR)

print(f"Elapsed time: {time.time()- start:.4f} seconds")
# (Optional) Display the image
cv2.imshow("Camera Snapshot", image_cv2)
cv2.waitKey(0)
cv2.destroyAllWindows()

# with open("camera_snapshot.jpg", "wb") as f:
#     f.write(response.content)

