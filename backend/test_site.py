
from dotenv import load_dotenv
from sie_sdk import SIEClient
from sie_sdk.types import Item

load_dotenv()
client = SIEClient()

message = "Bhai, 20 kg basmati rice and 5 oil tins bhej dena."

result = client.extract(
    "fastino/gliner2-large-v1",
    Item(text=message),
    labels=["product", "quantity", "unit"]
)

print(result)
