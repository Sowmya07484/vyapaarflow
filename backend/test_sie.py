
from dotenv import load_dotenv
from sie_sdk import SIEClient

load_dotenv()

client = SIEClient()

print("Connecting to Superlinked SIE...")

result = client.encode(
    "BAAI/bge-m3",
    {"text": "20 kg basmati rice and 5 oil tins"}
)

print("SIE connection successful!")
print("Embedding dimensions:", len(result["dense"]))
