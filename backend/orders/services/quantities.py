import re
from decimal import Decimal, InvalidOperation


MAX_QUANTITY = 2147483647
NUMBER = r"\d+(?:\.\d+)?"
QUANTITY_ENTITY = re.compile(
    rf"\s*({NUMBER})\s*([^\W\d_]+(?:[\s-]+[^\W\d_]+)*)?\s*"
)


class QuantityValidationError(ValueError):
    pass


def parse_quantity(value):
    """Accept only positive whole quantities representable by OrderItem."""
    if isinstance(value, bool) or not isinstance(value, (str, int, float, Decimal)):
        raise QuantityValidationError("Quantity must be a positive whole number.")
    text = str(value).strip()
    if not re.fullmatch(NUMBER, text):
        raise QuantityValidationError("Quantity must be a positive whole number.")
    try:
        quantity = Decimal(text)
    except InvalidOperation as exc:
        raise QuantityValidationError("Quantity must be a positive whole number.") from exc
    if quantity != quantity.to_integral_value() or not 1 <= quantity <= MAX_QUANTITY:
        raise QuantityValidationError("Quantity must be a positive whole number within the supported range.")
    return int(quantity)


def parse_quantity_entity(value):
    if not isinstance(value, str) or not (match := QUANTITY_ENTITY.fullmatch(value)):
        raise QuantityValidationError("The extracted quantity could not be understood.")
    return parse_quantity(match.group(1)), (match.group(2) or "").strip()


def validate_extracted_quantities(items):
    normalized = []
    for index, item in enumerate(items, start=1):
        if not isinstance(item, dict):
            raise QuantityValidationError(f"Order item {index} is invalid.")
        try:
            quantity = parse_quantity(item.get("quantity", 1))
        except QuantityValidationError as exc:
            raise QuantityValidationError(f"Item {index}: {exc}") from exc
        normalized.append({**item, "quantity": quantity})
    return normalized
