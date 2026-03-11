"""Async seed script to populate the database with initial data."""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings
from app.utils.auth import hash_password
from app.utils.date_utils import utc_now
from app.models.domain.item import calculate_status
from app.logger import get_logger

logger = get_logger(__name__)


async def seed_users(db):
    collection = db.users
    await collection.delete_many({})

    now = utc_now()
    users = [
        {
            "name": "Admin User",
            "email": "admin@inventory.com",
            "password": hash_password("admin123"),
            "role": "admin",
            "created_at": now,
            "updated_at": now,
        },
        {
            "name": "Store Manager",
            "email": "manager@inventory.com",
            "password": hash_password("manager123"),
            "role": "store_manager",
            "created_at": now,
            "updated_at": now,
        },
        {
            "name": "Staff Member",
            "email": "staff@inventory.com",
            "password": hash_password("staff123"),
            "role": "staff",
            "created_at": now,
            "updated_at": now,
        },
    ]

    result = await collection.insert_many(users)
    logger.info(f"Seeded {len(result.inserted_ids)} users")


async def seed_locations(db):
    collection = db.locations
    await collection.delete_many({})

    now = utc_now()
    locations = [
        {
            "name": "Downtown Pharmacy",
            "address": "123 Main St, Downtown",
            "created_at": now,
        },
        {
            "name": "Westside Health Store",
            "address": "456 West Ave, Westside",
            "created_at": now,
        },
        {
            "name": "North Mall Pharmacy",
            "address": "789 North Blvd, Mall District",
            "created_at": now,
        },
    ]

    result = await collection.insert_many(locations)
    location_ids = [str(lid) for lid in result.inserted_ids]
    logger.info(f"Seeded {len(location_ids)} locations")
    return location_ids


async def seed_items(db, location_ids: list[str]):
    collection = db.items
    await collection.delete_many({})

    now = utc_now()
    raw_items = [
        {
            "name": "Amoxicillin 500mg",
            "sku": "MED-AMX-500",
            "category": "medicines",
            "quantity": 250,
            "location_id": location_ids[0],
            "unit_price": 12.99,
            "reorder_level": 50,
        },
        {
            "name": "Ibuprofen 200mg",
            "sku": "MED-IBU-200",
            "category": "medicines",
            "quantity": 15,
            "location_id": location_ids[0],
            "unit_price": 8.49,
            "reorder_level": 30,
        },
        {
            "name": "Vitamin D3 1000IU",
            "sku": "SUP-VTD-1000",
            "category": "supplements",
            "quantity": 500,
            "location_id": location_ids[1],
            "unit_price": 15.99,
            "reorder_level": 100,
        },
        {
            "name": "Insulin Glargine",
            "sku": "MED-INS-GLR",
            "category": "medicines",
            "quantity": 0,
            "location_id": location_ids[1],
            "unit_price": 89.99,
            "reorder_level": 20,
        },
        {
            "name": "Bandages - Sterile Pack",
            "sku": "SUP-BND-STR",
            "category": "consumables",
            "quantity": 120,
            "location_id": location_ids[2],
            "unit_price": 6.99,
            "reorder_level": 25,
        },
    ]

    items = []
    for raw in raw_items:
        raw["status"] = calculate_status(raw["quantity"], raw["reorder_level"])
        raw["created_by"] = "system",
        raw["created_at"] = now
        raw["updated_at"] = now
        raw["version"] = 1
        items.append(raw)

    result = await collection.insert_many(items)
    logger.info(f"Seeded {len(result.inserted_ids)} items")


async def run_seed():
    client = AsyncIOMotorClient(settings.mongo_uri)
    db = client[settings.mongo_db_name]

    logger.info("Starting database seed...")
    await seed_users(db)
    location_ids = await seed_locations(db)
    await seed_items(db, location_ids)
    logger.info("Database seeding completed!")

    client.close()


if __name__ == "__main__":
    asyncio.run(run_seed())
