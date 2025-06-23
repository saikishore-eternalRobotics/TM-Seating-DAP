import subprocess
import platform

def ping_ip(ip_address, count=1, timeout=1000):
    """
    Ping an IP address to check connectivity.

    Args:
        ip_address (str): The IP address to ping.
        count (int): Number of echo requests to send.
        timeout (int): Timeout in milliseconds for each request.

    Returns:
        bool: True if ping is successful, False otherwise.
    """
    param_count = '-n' if platform.system().lower() == 'windows' else '-c'
    param_timeout = '-w' if platform.system().lower() == 'windows' else '-W'

    try:
        result = subprocess.run(
            ['ping', param_count, str(count), param_timeout, str(timeout), ip_address],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL
        )
        return result.returncode == 0
    except Exception as e:
        print(f"Error: {e}")
        return False
if ping_ip("192.168.1.13"):
    print("Ping successful!")
else:
    print("Ping failed.")
