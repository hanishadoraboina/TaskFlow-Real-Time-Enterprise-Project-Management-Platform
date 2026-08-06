"""
TaskFlow — Production WSGI Entry Point
Used by Gunicorn, Waitress, Eventlet, or uWSGI for production deployments.

Usage:
    gunicorn -k eventlet -w 1 wsgi:app
"""

from app import create_app
from sockets import socketio

app = create_app()

if __name__ == "__main__":
    socketio.run(app)
