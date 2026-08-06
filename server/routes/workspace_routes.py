from flask import Blueprint
from controllers import workspace_controller

workspace_bp = Blueprint("workspace", __name__)
workspace_bp.strict_slashes = False

workspace_bp.add_url_rule(
    "",
    view_func=workspace_controller.get_all,
    methods=["GET"],
)

workspace_bp.add_url_rule(
    "/",
    view_func=workspace_controller.get_all,
    methods=["GET"],
)

workspace_bp.add_url_rule(
    "",
    view_func=workspace_controller.create,
    methods=["POST"],
)

workspace_bp.add_url_rule(
    "/",
    view_func=workspace_controller.create,
    methods=["POST"],
)

workspace_bp.add_url_rule(
    "/<int:id>",
    view_func=workspace_controller.get_by_id,
    methods=["GET"],
)

workspace_bp.add_url_rule(
    "/<int:id>/",
    view_func=workspace_controller.get_by_id,
    methods=["GET"],
)

workspace_bp.add_url_rule(
    "/<int:id>",
    view_func=workspace_controller.update,
    methods=["PUT"],
)

workspace_bp.add_url_rule(
    "/<int:id>/",
    view_func=workspace_controller.update,
    methods=["PUT"],
)

workspace_bp.add_url_rule(
    "/<int:id>",
    view_func=workspace_controller.delete,
    methods=["DELETE"],
)

workspace_bp.add_url_rule(
    "/<int:id>/",
    view_func=workspace_controller.delete,
    methods=["DELETE"],
)
