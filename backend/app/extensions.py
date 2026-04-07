from flask_pymongo import PyMongo
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager
from flask_socketio import SocketIO

mongo: PyMongo = PyMongo()
bcrypt: Bcrypt = Bcrypt()
jwt: JWTManager = JWTManager()
socketio: SocketIO = SocketIO(cors_allowed_origins="*")

__all__ = ["mongo", "bcrypt", "jwt", "socketio"]
