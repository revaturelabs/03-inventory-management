ITEM_CATEGORIES = ["medicines", "supplements", "devices", "consumables", "other"]
ITEM_STATUSES = ["available", "low_stock", "out_of_stock"]


def calculate_status(quantity: int, reorder_level: int) -> str:
    if quantity == 0:
        return "out_of_stock"
    if quantity <= reorder_level:
        return "low_stock"
    return "available"
