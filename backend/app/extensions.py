from flask_pymongo import PyMongo
from flask_bcrypt import Bcrypt

mongo: PyMongo = PyMongo()
bcrypt: Bcrypt = Bcrypt()

__all__ = ["mongo", "bcrypt"]
