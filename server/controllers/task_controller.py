from flask import request
from flask_jwt_extended import get_jwt_identity
from services import task_service
from utils.response import success_response, error_response
from middleware.auth_middleware import jwt_required

@jwt_required()
def create():
    """POST /api/tasks"""
    data = request.get_json(silent=True) or {}
    list_id = data.get("listId") or data.get("list_id") or data.get("list")
    title = data.get("title")
    description = data.get("description", "")
    priority = data.get("priority", "Medium")
    due_date = data.get("dueDate") or data.get("due_date") or "No due date"
    labels = data.get("labels") or []
    assignee_name = data.get("assigneeName") or data.get("assignee_name") or "Unassigned"

    if not list_id:
        return error_response("List ID is required to create a card.", 400)

    try:
        user_id = int(get_jwt_identity())
        task = task_service.create_task(
            list_id=int(list_id),
            title=title,
            description=description,
            priority=priority,
            due_date=due_date,
            labels=labels,
            assignee_name=assignee_name,
            owner_id=user_id
        )
        return success_response("Card created successfully.", task, 201)
    except ValueError as e:
        return error_response(str(e), 400)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] task_controller.create(): {e}")
        return error_response("Failed to create card.", 500)

@jwt_required()
def get_all():
    """GET /api/tasks"""
    filters = {
        "boardId": request.args.get("boardId") or request.args.get("board_id"),
        "listId": request.args.get("listId") or request.args.get("list_id")
    }
    try:
        user_id = int(get_jwt_identity())
        tasks = task_service.get_tasks_for_user(user_id, filters)
        return success_response("Cards retrieved successfully.", tasks, 200)
    except ValueError as e:
        return error_response(str(e), 400)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] task_controller.get_all(): {e}")
        return error_response("Failed to retrieve cards.", 500)

@jwt_required()
def get_by_id(id):
    """GET /api/tasks/<id>"""
    try:
        user_id = int(get_jwt_identity())
        task = task_service.get_task_by_id(int(id), user_id)
        return success_response("Card retrieved successfully.", task, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] task_controller.get_by_id(): {e}")
        return error_response("Failed to retrieve card details.", 500)

@jwt_required()
def update(id):
    """PUT /api/tasks/<id>"""
    data = request.get_json(silent=True) or {}
    try:
        user_id = int(get_jwt_identity())
        task = task_service.update_task(int(id), data, user_id)
        return success_response("Card updated successfully.", task, 200)
    except ValueError as e:
        return error_response(str(e), 400)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] task_controller.update(): {e}")
        return error_response("Failed to update card details.", 500)

@jwt_required()
def delete(id):
    """DELETE /api/tasks/<id>"""
    try:
        user_id = int(get_jwt_identity())
        task_service.delete_task(int(id), user_id)
        return success_response("Card deleted successfully.", {}, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] task_controller.delete(): {e}")
        return error_response("Failed to delete card.", 500)

@jwt_required()
def patch_status(id):
    """PATCH /api/tasks/<id>/status"""
    data = request.get_json(silent=True) or {}
    destination_list_id = data.get("listId") or data.get("list_id")
    destination_index = data.get("index")

    if not destination_list_id:
        return error_response("Destination list ID is required.", 400)
    if destination_index is None:
        return error_response("Destination index is required.", 400)

    try:
        user_id = int(get_jwt_identity())
        task = task_service.move_task(
            task_id=int(id),
            destination_list_id=int(destination_list_id),
            destination_index=int(destination_index),
            owner_id=user_id
        )
        return success_response("Card moved successfully.", task, 200)
    except ValueError as e:
        return error_response(str(e), 400)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] task_controller.patch_status(): {e}")
        return error_response("Failed to move card.", 500)

@jwt_required()
def upload_attachment(id):
    """POST /api/tasks/<id>/attachments"""
    if 'file' not in request.files:
        return error_response("No file part in request.", 400)
    file = request.files['file']
    if file.filename == '':
        return error_response("No file selected.", 400)
        
    try:
        import os
        import uuid
        from werkzeug.utils import secure_filename
        from flask import current_app
        
        # Calculate file size
        file.seek(0, os.SEEK_END)
        size_bytes = file.tell()
        file.seek(0)
        
        # Human readable file size
        if size_bytes < 1024:
            size_str = f"{size_bytes} B"
        elif size_bytes < 1024 * 1024:
            size_str = f"{round(size_bytes / 1024, 1)} KB"
        else:
            size_str = f"{round(size_bytes / (1024 * 1024), 1)} MB"
            
        # Determine file type
        ext = file.filename.rsplit('.', 1)[1].lower() if '.' in file.filename else 'unknown'
        if ext in ['png', 'jpg', 'jpeg', 'gif', 'webp']:
            file_type = 'Image'
        elif ext in ['pdf']:
            file_type = 'PDF'
        elif ext in ['doc', 'docx', 'txt', 'rtf', 'odt']:
            file_type = 'Doc'
        else:
            file_type = ext.upper()
            
        unique_filename = f"{uuid.uuid4().hex}_{secure_filename(file.filename)}"
        upload_folder = os.path.join(current_app.root_path, 'uploads')
        os.makedirs(upload_folder, exist_ok=True)
        file_path = os.path.join(upload_folder, unique_filename)
        file.save(file_path)
        
        # Build url path
        file_url = f"/api/uploads/{unique_filename}"
        
        user_id = int(get_jwt_identity())
        task = task_service.add_task_attachment(
            task_id=int(id),
            file_name=file.filename,
            file_type=file_type,
            file_size=size_str,
            url=file_url,
            owner_id=user_id
        )
        return success_response("Attachment uploaded successfully.", task, 201)
    except ValueError as e:
        return error_response(str(e), 400)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] task_controller.upload_attachment(): {e}")
        return error_response("Failed to upload attachment.", 500)
