"""
TaskFlow — Flask Application Factory

Usage:
    # Development
    python app.py

    # Via Flask CLI
    flask run --port 5000

    # With Gunicorn (production)
    gunicorn "app:create_app()"
"""

import os
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_migrate import Migrate

from config import get_config
from database import db
from sockets import socketio


def create_app(config_class=None) -> Flask:
    """
    Application factory pattern.
    Creates and configures the Flask app instance.
    """
    app = Flask(__name__)

    # ── Load configuration ────────────────────────────────────────────
    cfg = config_class or get_config()
    app.config.from_object(cfg)

    # ── Initialize extensions ─────────────────────────────────────────
    db.init_app(app)
    jwt = JWTManager(app)
    Migrate(app, db)
    socketio.init_app(app, cors_allowed_origins="*")

    # ── Ensure uploads folder exists ──────────────────────────────────
    uploads_dir = os.path.join(app.root_path, 'uploads')
    os.makedirs(uploads_dir, exist_ok=True)

    # ── CORS configuration ───────────────────────────────────────────
    frontend_config = app.config.get("FRONTEND_URL", "*")
    if frontend_config and frontend_config.strip() != "*":
        allowed_origins = [
            url.strip().rstrip("/")
            for url in frontend_config.split(",")
            if url.strip()
        ]
    else:
        allowed_origins = "*"

    CORS(
        app,
        resources={r"/api/*": {"origins": allowed_origins}},
        supports_credentials=True,
    )

    # ── Register blueprints ───────────────────────────────────────────
    from routes.auth_routes import auth_bp
    from routes.workspace_routes import workspace_bp
    from routes.board_routes import board_bp
    from routes.list_routes import list_bp
    from routes.task_routes import task_bp
    from routes.comment_routes import comment_bp
    from routes.activity_routes import activity_bp
    from routes.notification_routes import notification_bp
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(workspace_bp, url_prefix="/api/workspaces")
    app.register_blueprint(board_bp, url_prefix="/api/boards")
    app.register_blueprint(list_bp, url_prefix="/api/lists")
    app.register_blueprint(task_bp, url_prefix="/api/tasks")
    app.register_blueprint(comment_bp, url_prefix="/api/comments")
    app.register_blueprint(activity_bp, url_prefix="/api/activity")
    app.register_blueprint(notification_bp, url_prefix="/api/notifications")

    # ── Import models for Flask-Migrate detection & table creation ────
    import models  # noqa: F401

    # ── Auto-create database tables on startup if missing ─────────────
    with app.app_context():
        try:
            db.create_all()
        except Exception as e:
            print(f"[WARN] db.create_all(): {e}")

    # ── Global error handlers ─────────────────────────────────────────

    @app.errorhandler(400)
    def bad_request(error):
        return jsonify({"success": False, "message": "Bad request.", "data": {}}), 400

    @app.errorhandler(401)
    def unauthorized(error):
        return jsonify({"success": False, "message": "Authentication required.", "data": {}}), 401

    @app.errorhandler(403)
    def forbidden(error):
        return jsonify({"success": False, "message": "You do not have permission to access this resource.", "data": {}}), 403

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({"success": False, "message": "The requested resource was not found.", "data": {}}), 404

    @app.errorhandler(405)
    def method_not_allowed(error):
        return jsonify({"success": False, "message": "HTTP method not allowed on this endpoint.", "data": {}}), 405

    @app.errorhandler(500)
    def internal_error(error):
        db.session.rollback()  # Roll back any failed transactions
        return jsonify({"success": False, "message": "An internal server error occurred.", "data": {}}), 500

    # ── JWT error handlers ────────────────────────────────────────────

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({"success": False, "message": "Your session has expired. Please log in again.", "data": {}}), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        return jsonify({"success": False, "message": "Invalid authentication token.", "data": {}}), 401

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        return jsonify({"success": False, "message": "Authentication token is missing.", "data": {}}), 401

    # ── Health check endpoint ─────────────────────────────────────────
    @app.route("/api/health", methods=["GET"])
    def health_check():
        return jsonify({"success": True, "message": "TaskFlow API is running.", "data": {"status": "healthy"}}), 200

    @app.route("/api/uploads/<filename>", methods=["GET"])
    def serve_uploaded_file(filename):
        import os
        from flask import send_from_directory
        return send_from_directory(os.path.join(app.root_path, 'uploads'), filename)

    return app


# ── Entry point ───────────────────────────────────────────────────────────────
if __name__ == "__main__":
    flask_app = create_app()

    port = int(os.getenv("PORT", 5000))
    debug = os.getenv("FLASK_DEBUG", "True").lower() == "true"

    print(f"\n[OK] TaskFlow API server starting on http://localhost:{port}")
    print(f"    Environment : {os.getenv('FLASK_ENV', 'development')}")
    print(f"    Debug mode  : {debug}")
    print(f"    Frontend URL: {flask_app.config.get('FRONTEND_URL')}\n")

    # Run Socket.IO instead of Flask's basic development web server
    socketio.run(flask_app, host="0.0.0.0", port=port, debug=debug, allow_unsafe_werkzeug=True)
