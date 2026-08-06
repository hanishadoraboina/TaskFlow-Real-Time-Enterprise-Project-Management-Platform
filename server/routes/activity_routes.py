from flask import Blueprint
from controllers import activity_controller

activity_bp = Blueprint("activity", __name__)
activity_bp.strict_slashes = False

activity_bp.add_url_rule(
    "",
    view_func=activity_controller.get_activities,
    methods=["GET"],
)

activity_bp.add_url_rule(
    "/",
    view_func=activity_controller.get_activities,
    methods=["GET"],
)

activity_bp.add_url_rule(
    "",
    view_func=activity_controller.create,
    methods=["POST"],
)

activity_bp.add_url_rule(
    "/",
    view_func=activity_controller.create,
    methods=["POST"],
)
