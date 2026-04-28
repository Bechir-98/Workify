from datetime import datetime

from bson import ObjectId

from app.extensions import mongo


class ReportModel:
    @staticmethod
    def _collection():
        if mongo.db is None:
            raise RuntimeError("MongoDB is not initialized. Ensure create_app() has run.")
        return mongo.db.reports

    @staticmethod
    def create_report(payload: dict):
        report = {
            "_id": ObjectId(),
            "target_type": payload.get("target_type"),
            "target_id": payload.get("target_id"),
            "reason": payload.get("reason", "").strip(),
            "details": payload.get("details", "").strip(),
            "status": "open",  # open | resolved
            "reporter_id": ObjectId(payload["reporter_id"]),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "resolved_by": None,
            "resolved_at": None,
        }
        ReportModel._collection().insert_one(report)
        return report

    @staticmethod
    def list_reports(status: str = "open", limit: int = 50):
        query = {}
        if status:
            query["status"] = status
        return list(
            ReportModel._collection()
            .find(query)
            .sort("created_at", -1)
            .limit(limit)
        )

    @staticmethod
    def find_by_id(report_id: str):
        try:
            return ReportModel._collection().find_one({"_id": ObjectId(report_id)})
        except Exception:
            return None

    @staticmethod
    def resolve(report_id: str, admin_id: str):
        ReportModel._collection().update_one(
            {"_id": ObjectId(report_id)},
            {
                "$set": {
                    "status": "resolved",
                    "resolved_by": ObjectId(admin_id),
                    "resolved_at": datetime.utcnow(),
                    "updated_at": datetime.utcnow(),
                }
            },
        )

