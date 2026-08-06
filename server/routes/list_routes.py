from flask import Blueprint
from controllers import list_controller

list_bp = Blueprint("list", __name__)
list_bp.strict_slashes = False

list_bp.add_url_rule(
    "",
    view_func=list_controller.create,
    methods=["POST"],
)

list_bp.add_url_rule(
    "/",
    view_func=list_controller.create,
    methods=["POST"],
)

list_bp.add_url_rule(
    "/<int:id>",
    view_func=list_controller.update,
    methods=["PUT"],
)

list_bp.add_url_rule(
    "/<int:id>/",
    view_func=list_controller.update,
    methods=["PUT"],
)

list_bp.add_url_rule(
    "/<int:id>",
    view_func=list_controller.delete,
    methods=["DELETE"],
)

list_bp.add_url_rule(
    "/<int:id>/",
    view_func=list_controller.delete,
    methods=["DELETE"],
)

list_bp.add_url_rule(
    "/<int:id>/move",
    view_func=list_controller.move,
    methods=["PATCH"],
)

list_bp.add_url_rule(
    "/<int:id>/move/",
    view_func=list_controller.move,
    methods=["PATCH"],
)
