from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.models.report_model import ReportModel

reports_bp = Blueprint("reports_bp", __name__)


@reports_bp.route("", methods=["POST"])
@jwt_required()
def create_report():
    user_id = get_jwt_identity()
    data = request.get_json() or {}

    target_type = (data.get("target_type") or "").strip()
    target_id = (data.get("target_id") or "").strip()
    reason = (data.get("reason") or "").strip()
    details = (data.get("details") or "").strip()

    if target_type not in {"gig"}:
        return jsonify({"error": "Invalid target_type"}), 400

    if not target_id:
        return jsonify({"error": "target_id is required"}), 400

    if not reason:
        return jsonify({"error": "reason is required"}), 400

    report = ReportModel.create_report({
        "target_type": target_type,
        "target_id": target_id,
        "reason": reason,
        "details": details,
        "reporter_id": str(user_id),
    })

    return jsonify({
        "message": "Report submitted",
        "report": {
            "id": str(report["_id"]),
            "status": report.get("status"),
            "target_type": report.get("target_type"),
            "target_id": report.get("target_id"),
            "reason": report.get("reason"),
            "details": report.get("details"),
            "created_at": report.get("created_at").isoformat() if report.get("created_at") else None,
        },
    }), 201

