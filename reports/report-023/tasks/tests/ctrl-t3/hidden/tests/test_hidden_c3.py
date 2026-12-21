from hashlib import sha256
import unittest
from app import create_app, db
from app.models import User
from config import Config


class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite://'
    ELASTICSEARCH_URL = None


def h(email):
    return sha256(email.encode('utf-8')).hexdigest()


class AvatarCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app(TestConfig)
        self.ctx = self.app.app_context()
        self.ctx.push()
        db.create_all()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.ctx.pop()

    def test_sha256_of_email(self):
        u = User(username='john', email='john@example.com')
        self.assertEqual(u.avatar(128), f'https://www.gravatar.com/avatar/{h("john@example.com")}?d=identicon&s=128')

    def test_lowercases_email(self):
        u = User(username='mary', email='Mary.Smith@Example.COM')
        self.assertEqual(u.avatar(36), f'https://www.gravatar.com/avatar/{h("mary.smith@example.com")}?d=identicon&s=36')

    def test_trims_email(self):
        u = User(username='sam', email='  sam@example.com ')
        self.assertIn(h('sam@example.com'), u.avatar(70))

    def test_size_parameter(self):
        u = User(username='john', email='john@example.com')
        self.assertTrue(u.avatar(256).endswith('?d=identicon&s=256'))

    def test_api_avatar_link(self):
        u = User(username='john', email='john@example.com')
        u.set_password('cat')
        db.session.add(u)
        db.session.commit()
        with self.app.test_request_context():
            self.assertEqual(u.to_dict()['_links']['avatar'],
                             f'https://www.gravatar.com/avatar/{h("john@example.com")}?d=identicon&s=128')
