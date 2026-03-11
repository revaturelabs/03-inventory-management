from app.dao.item_dao import ItemDAO
from app.models.schemas.item import ItemCreateSchema, ItemUpdateSchema, ItemListParams
from app.models.domain.item import calculate_status
from app.utils.id_generator import generate_item_id
from app.utils.date_utils import utc_now
from app.exceptions import (
    ResourceNotFoundException,
    DuplicateResourceException,
    ConflictException,
    ValidationException,
)
from app.logger import get_logger

logger = get_logger(__name__)


def _serialize_item(doc: dict) -> dict:
    """Convert a MongoDB document to a JSON-safe dict."""
    item = {**doc}
    item["id"] = str(item.pop("_id"))
    return item


class ItemService:
    def __init__(self, dao: ItemDAO):
        self.dao = dao

    async def create_item(self, schema: ItemCreateSchema, created_by: str) -> dict:
        existing = await self.dao.find_by_sku(schema.sku)
        if existing:
            raise DuplicateResourceException("sku", schema.sku)

        now = utc_now()
        status = calculate_status(schema.quantity, schema.reorder_level)

        data = {
            "item_id": generate_item_id(),
            "name": schema.name,
            "sku": schema.sku,
            "category": schema.category,
            "quantity": schema.quantity,
            "location_id": schema.location_id,
            "unit_price": schema.unit_price,
            "reorder_level": schema.reorder_level,
            "status": status,
            "created_by": created_by,
            "created_at": now,
            "updated_at": now,
            "version": 1,
        }

        doc = await self.dao.create(data)
        logger.info(f"Created item: {doc['_id']} (SKU: {schema.sku})")
        return _serialize_item(doc)

    async def get_item(self, item_id: str) -> dict:
        doc = await self.dao.find_by_id(item_id)
        if not doc:
            raise ResourceNotFoundException("Item", item_id)
        return _serialize_item(doc)

    async def list_items(self, params: ItemListParams) -> tuple[list[dict], int]:
        filter_dict: dict = {}

        if params.location_id:
            filter_dict["location_id"] = params.location_id
        if params.category:
            filter_dict["category"] = params.category
        if params.low_stock:
            filter_dict["status"] = {"$in": ["low_stock", "out_of_stock"]}
        if params.search:
            filter_dict["$or"] = [
                {"name": {"$regex": params.search, "$options": "i"}},
                {"sku": {"$regex": params.search, "$options": "i"}},
            ]

        skip = (params.page - 1) * params.limit
        docs = await self.dao.find_many(filter_dict, skip, params.limit)
        total = await self.dao.count(filter_dict)

        items = [_serialize_item(d) for d in docs]
        return items, total

    async def update_item(self, item_id: str, schema: ItemUpdateSchema) -> dict:
        current = await self.dao.find_by_id(item_id)
        if not current:
            raise ResourceNotFoundException("Item", item_id)

        update_data = schema.model_dump(exclude_none=True, exclude={"version"})
        if not update_data:
            raise ValidationException("No fields to update")

        # Recalculate status if quantity or reorder_level changed
        new_quantity = update_data.get("quantity", current["quantity"])
        new_reorder_level = update_data.get("reorder_level", current["reorder_level"])
        update_data["status"] = calculate_status(new_quantity, new_reorder_level)
        update_data["updated_at"] = utc_now()

        updated = await self.dao.update(item_id, schema.version, update_data)
        if not updated:
            raise ConflictException(
                "Item was modified by another user. Please refresh and try again."
            )

        logger.info(f"Updated item: {item_id}")
        return _serialize_item(updated)
