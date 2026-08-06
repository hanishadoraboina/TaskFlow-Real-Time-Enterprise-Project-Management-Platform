from flask import Blueprint
from controllers import notification_controller

notification_bp = Blueprint("notification", __name__)
notification_bp.strict_slashes = False

notification_bp.add_url_rule(
    "",
    view_func=notification_controller.get_all,
    methods=["GET"],
)

notification_bp.add_url_rule(
    "/",
    view_func=notification_controller.get_all,
    methods=["GET"],
)

notification_bp.add_url_rule(
    "/read",
    view_func=notification_controller.mark_read,
    methods=["PATCH"],
)

notification_bp.add_url_rule(
    "/read/",
    view_func=notification_controller.mark_read,
    methods=["PATCH"],
)

notification_bp.add_url_rule(
    "/read/all",
    view_func=notification_controller.mark_all_read,
    methods=["PATCH"],
)

notification_bp.add_url_rule(
    "/read/all/",
    view_func=notification_controller.mark_all_read,
    methods=["PATCH"],
)

notification_bp.add_url_rule(
    "",
    view_func=notification_controller.create,
    methods=["POST"],
)

notification_bp.add_url_rule(
    "/",
    view_func=notification_controller.create,
    methods=["POST"],
)
