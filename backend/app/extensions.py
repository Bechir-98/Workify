from flask_pymongo import PyMongo
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager

mongo: PyMongo = PyMongo()
bcrypt: Bcrypt = Bcrypt()
jwt: JWTManager = JWTManager()

__all__ = ["mongo", "bcrypt", "jwt"]
