from dotenv import load_dotenv
from sie_sdk import SIEClient

load_dotenv()
client = SIEClient()

for model in client.list_models():
    print(
        model["name"],
        "| Inputs:", model["inputs"],
        "| Outputs:", model["outputs"]
    )