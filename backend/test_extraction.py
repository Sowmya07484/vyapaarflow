from dotenv import load_dotenv
from sie_sdk import SIEClient
from sie_sdk.types import Item

load_dotenv()
client = SIEClient()

result = client.extract(
    "fastino/gliner2-large-v1",
    Item(text="20 kg basmati rice and 5 oil tins"),
    labels=["product", "quantity", "unit"]
)

for entity in result["entities"]:
    print(entity["label"], ":", entity["text"])