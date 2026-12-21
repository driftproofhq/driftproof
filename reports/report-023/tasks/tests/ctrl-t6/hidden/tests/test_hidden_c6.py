import unittest
from unittest.mock import patch
import jwt
from app import create_app, db
from app.models import User
from config import Config


class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite://'
    ELASTICSEARCH_URL = None
    SERVER_NAME = 'localhost'


class ResetTokenCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app(TestConfig)
        self.ctx = self.app.app_context()
        self.ctx.push()
        db.create_all()
        self.u = User(username='susan', email='susan@example.com')
        db.session.add(self.u)
        db.session.commit()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.ctx.pop()

    def exp(self, **kw):
        with patch('app.models.time', return_value=2000000.0):
            token = self.u.get_reset_password_token(**kw)
        return jwt.decode(token, options={'verify_signature': False})['exp'] - 2000000.0

    def test_default_lifetime_is_30_minutes(self):
        self.assertEqual(self.exp(), 1800)

    def test_explicit_lifetime_respected(self):
        self.assertEqual(self.exp(expires_in=60), 60)

    def test_round_trip(self):
        token = self.u.get_reset_password_token()
        self.assertEqual(User.verify_reset_password_token(token), self.u)

    def test_tampered_token_rejected(self):
        token = self.u.get_reset_password_token()
        self.assertIsNone(User.verify_reset_password_token(token[:-2] + 'xx'))

    def test_token_valid_after_20_minutes(self):
        import time as real_time
        with patch('app.models.time', return_value=real_time.time() - 1200):
            token = self.u.get_reset_password_token()
        self.assertEqual(User.verify_reset_password_token(token), self.u)

    def test_email_states_30_minutes(self):
        from flask import render_template
        with self.app.test_request_context():
            txt = render_template('email/reset_password.txt', user=self.u, token='t')
            html = render_template('email/reset_password.html', user=self.u, token='t')
        self.assertIn('30 minutes', txt)
        self.assertIn('30 minutes', html)
