from flask import Blueprint
from controllers import comment_controller

comment_bp = Blueprint("comment", __name__)
comment_bp.strict_slashes = False

comment_bp.add_url_rule(
    "",
    view_func=comment_controller.get_comments,
    methods=["GET"],
)

comment_bp.add_url_rule(
    "/",
    view_func=comment_controller.get_comments,
    methods=["GET"],
)

comment_bp.add_url_rule(
    "",
    view_func=comment_controller.create,
    methods=["POST"],
)

comment_bp.add_url_rule(
    "/",
    view_func=comment_controller.create,
    methods=["POST"],
)

comment_bp.add_url_rule(
    "/<int:id>",
    view_func=comment_controller.update,
    methods=["PUT"],
)

comment_bp.add_url_rule(
    "/<int:id>/",
    view_func=comment_controller.update,
    methods=["PUT"],
)

comment_bp.add_url_rule(
    "/<int:id>",
    view_func=comment_controller.delete,
    methods=["DELETE"],
)

comment_bp.add_url_rule(
    "/<int:id>/",
    view_func=comment_controller.delete,
    methods=["DELETE"],
)
