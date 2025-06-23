import requests
from requests.auth import HTTPBasicAuth

# Camera details
camera_ip = '192.168.1.13'  # replace with your camera IP
username = 'admin'            # replace with your username
password = 'Admin#123'    # replace with your password
port = "80"
# URL to fetch information (for example, snapshot)
url = f'https://{camera_ip}:85/cgi-bin/status.cgi'
# http://<camera-ip>:<port>/cgi-bin/status.cgi



# Disable warnings for self-signed certificates (optional)
requests.packages.urllib3.disable_warnings(requests.packages.urllib3.exceptions.InsecureRequestWarning)
print(type(requests))
try:
    response = requests.get(url, auth=HTTPBasicAuth(username, password), verify=False)
    print(response)
    if response.status_code == 200:
        # Save the snapshot to a file (if it's an image)
        with open('snapshot.jpg', 'wb') as f:
            f.write(response.content)
        print("Snapshot saved as snapshot.jpg")
    else:
        print(f"Failed to fetch data. Status code: {response.status_code}")
except Exception as e:
    print(f"Error: {e}")
