from flask import Blueprint
from controllers import board_controller

board_bp = Blueprint("board", __name__)
board_bp.strict_slashes = False

board_bp.add_url_rule(
    "",
    view_func=board_controller.get_all,
    methods=["GET"],
)

board_bp.add_url_rule(
    "/",
    view_func=board_controller.get_all,
    methods=["GET"],
)

board_bp.add_url_rule(
    "",
    view_func=board_controller.create,
    methods=["POST"],
)

board_bp.add_url_rule(
    "/",
    view_func=board_controller.create,
    methods=["POST"],
)

board_bp.add_url_rule(
    "/<int:id>",
    view_func=board_controller.get_by_id,
    methods=["GET"],
)

board_bp.add_url_rule(
    "/<int:id>/",
    view_func=board_controller.get_by_id,
    methods=["GET"],
)

board_bp.add_url_rule(
    "/<int:id>",
    view_func=board_controller.update,
    methods=["PUT"],
)

board_bp.add_url_rule(
    "/<int:id>/",
    view_func=board_controller.update,
    methods=["PUT"],
)

board_bp.add_url_rule(
    "/<int:id>",
    view_func=board_controller.delete,
    methods=["DELETE"],
)

board_bp.add_url_rule(
    "/<int:id>/",
    view_func=board_controller.delete,
    methods=["DELETE"],
)

board_bp.add_url_rule(
    "/<int:id>/lists",
    view_func=board_controller.get_lists,
    methods=["GET"],
)

board_bp.add_url_rule(
    "/<int:id>/lists/",
    view_func=board_controller.get_lists,
    methods=["GET"],
)

from controllers import board_member_controller

board_bp.add_url_rule(
    "/<int:board_id>/members",
    view_func=board_member_controller.get_members,
    methods=["GET"],
)
board_bp.add_url_rule(
    "/<int:board_id>/members/",
    view_func=board_member_controller.get_members,
    methods=["GET"],
)
board_bp.add_url_rule(
    "/<int:board_id>/members",
    view_func=board_member_controller.invite_member,
    methods=["POST"],
)
board_bp.add_url_rule(
    "/<int:board_id>/members/",
    view_func=board_member_controller.invite_member,
    methods=["POST"],
)
board_bp.add_url_rule(
    "/<int:board_id>/members/<int:user_id>",
    view_func=board_member_controller.update_role,
    methods=["PUT"],
)
board_bp.add_url_rule(
    "/<int:board_id>/members/<int:user_id>/",
    view_func=board_member_controller.update_role,
    methods=["PUT"],
)
board_bp.add_url_rule(
    "/<int:board_id>/members/<int:user_id>",
    view_func=board_member_controller.remove_member,
    methods=["DELETE"],
)
board_bp.add_url_rule(
    "/<int:board_id>/members/<int:user_id>/",
    view_func=board_member_controller.remove_member,
    methods=["DELETE"],
)
