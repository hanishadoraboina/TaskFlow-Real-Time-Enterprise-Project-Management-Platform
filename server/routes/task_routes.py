from flask import Blueprint
from controllers import task_controller

task_bp = Blueprint("task", __name__)
task_bp.strict_slashes = False

task_bp.add_url_rule(
    "",
    view_func=task_controller.create,
    methods=["POST"],
)

task_bp.add_url_rule(
    "/",
    view_func=task_controller.create,
    methods=["POST"],
)

task_bp.add_url_rule(
    "",
    view_func=task_controller.get_all,
    methods=["GET"],
)

task_bp.add_url_rule(
    "/",
    view_func=task_controller.get_all,
    methods=["GET"],
)

task_bp.add_url_rule(
    "/<int:id>",
    view_func=task_controller.get_by_id,
    methods=["GET"],
)

task_bp.add_url_rule(
    "/<int:id>/",
    view_func=task_controller.get_by_id,
    methods=["GET"],
)

task_bp.add_url_rule(
    "/<int:id>",
    view_func=task_controller.update,
    methods=["PUT"],
)

task_bp.add_url_rule(
    "/<int:id>/",
    view_func=task_controller.update,
    methods=["PUT"],
)

task_bp.add_url_rule(
    "/<int:id>",
    view_func=task_controller.delete,
    methods=["DELETE"],
)

task_bp.add_url_rule(
    "/<int:id>/",
    view_func=task_controller.delete,
    methods=["DELETE"],
)

task_bp.add_url_rule(
    "/<int:id>/status",
    view_func=task_controller.patch_status,
    methods=["PATCH"],
)

task_bp.add_url_rule(
    "/<int:id>/status/",
    view_func=task_controller.patch_status,
    methods=["PATCH"],
)

task_bp.add_url_rule(
    "/<int:id>/attachments",
    view_func=task_controller.upload_attachment,
    methods=["POST"],
)

task_bp.add_url_rule(
    "/<int:id>/attachments/",
    view_func=task_controller.upload_attachment,
    methods=["POST"],
)
