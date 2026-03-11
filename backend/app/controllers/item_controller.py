from motor.motor_asyncio import AsyncIOMotorDatabase
from app.services.item_service import ItemService
from app.dao.item_dao import ItemDAO
from app.models.schemas.item import ItemCreateSchema, ItemUpdateSchema, ItemListParams
from app.utils.response_utils import success_response, paginated_response
from app.logger import get_logger

logger = get_logger(__name__)


class ItemController:
    def __init__(self, db: AsyncIOMotorDatabase):
        dao = ItemDAO(db)
        self.service = ItemService(dao)

    async def create_item(self, schema: ItemCreateSchema, current_user: dict) -> dict:
        item = await self.service.create_item(schema, created_by=current_user["_id"])
        return success_response(data=item, message="Item created successfully")

    async def get_item(self, item_id: str) -> dict:
        item = await self.service.get_item(item_id)
        return success_response(data=item)

    async def list_items(self, params: ItemListParams) -> dict:
        items, total = await self.service.list_items(params)
        return paginated_response(
            data=items, total=total, page=params.page, limit=params.limit
        )

    async def update_item(self, item_id: str, schema: ItemUpdateSchema) -> dict:
        item = await self.service.update_item(item_id, schema)
        return success_response(data=item, message="Item updated successfully")
