from flask import request
from flask_socketio import SocketIO, join_room, leave_room, emit

socketio = SocketIO(cors_allowed_origins="*")

# Track active cursors by board
# format: { board_id: { session_id: { name: name, x: x, y: y } } }
active_cursors = {}

@socketio.on('connect')
def handle_connect():
    print(f"[SOCKETIO] Client connected: {request.sid}")

@socketio.on('disconnect')
def handle_disconnect():
    print(f"[SOCKETIO] Client disconnected: {request.sid}")
    # Remove from any cursor lists
    for board_id in list(active_cursors.keys()):
        if request.sid in active_cursors[board_id]:
            name = active_cursors[board_id][request.sid].get('name', 'Someone')
            del active_cursors[board_id][request.sid]
            # Notify others
            emit('cursor_removed', {'sid': request.sid, 'name': name}, to=f"board_{board_id}", include_self=False)

@socketio.on('join_board')
def handle_join_board(data):
    board_id = data.get('boardId')
    user_name = data.get('userName', 'Anonymous')
    if not board_id:
        return
        
    room = f"board_{board_id}"
    join_room(room)
    print(f"[SOCKETIO] Client {user_name} ({request.sid}) joined room {room}")

    # Initialize cursors list for board
    if board_id not in active_cursors:
        active_cursors[board_id] = {}

    # Store user placeholder coordinate
    active_cursors[board_id][request.sid] = {
        'sid': request.sid,
        'name': user_name,
        'x': 0,
        'y': 0
    }

    # Broadcast membership update
    emit('member_joined', {'sid': request.sid, 'userName': user_name}, to=room, include_self=False)

@socketio.on('leave_board')
def handle_leave_board(data):
    board_id = data.get('boardId')
    user_name = data.get('userName', 'Anonymous')
    if not board_id:
        return

    room = f"board_{board_id}"
    leave_room(room)
    print(f"[SOCKETIO] Client {user_name} ({request.sid}) left room {room}")

    if board_id in active_cursors and request.sid in active_cursors[board_id]:
        del active_cursors[board_id][request.sid]

    emit('member_left', {'sid': request.sid, 'userName': user_name}, to=room, include_self=False)

@socketio.on('move_card')
def handle_move_card(data):
    # Broadcast to all clients viewing the same board to refetch/update board state
    board_id = data.get('boardId')
    if board_id:
        emit('card_moved_update', data, to=f"board_{board_id}", include_self=False)

@socketio.on('board_content_changed')
def handle_board_content_changed(data):
    # Triggers for list changes, descriptions, label edits
    board_id = data.get('boardId')
    if board_id:
        emit('board_content_update', data, to=f"board_{board_id}", include_self=False)

@socketio.on('post_comment')
def handle_post_comment(data):
    board_id = data.get('boardId')
    if board_id:
        emit('new_comment_update', data, to=f"board_{board_id}", include_self=False)

@socketio.on('cursor_move')
def handle_cursor_move(data):
    board_id = data.get('boardId')
    x = data.get('x', 0)
    y = data.get('y', 0)
    user_name = data.get('userName', 'Anonymous')
    
    if not board_id:
        return

    if board_id in active_cursors and request.sid in active_cursors[board_id]:
        active_cursors[board_id][request.sid].update({
            'x': x,
            'y': y
        })

    # Broadcast coordinate updates to other viewers
    emit('cursor_update', {
        'sid': request.sid,
        'userName': user_name,
        'x': x,
        'y': y
      }, 
      to=f"board_{board_id}", 
      include_self=False
    )
