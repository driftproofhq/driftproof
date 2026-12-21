import unittest
from app import create_app, db
from app.models import User
from config import Config


class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite://'
    ELASTICSEARCH_URL = None


class CountCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app(TestConfig)
        self.ctx = self.app.app_context()
        self.ctx.push()
        db.create_all()
        self.a = User(username='ann', email='ann@example.com')
        self.b = User(username='bob', email='bob@example.com')
        self.c = User(username='cat', email='cat@example.com')
        db.session.add_all([self.a, self.b, self.c])
        db.session.commit()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.ctx.pop()

    def test_two_followers(self):
        self.b.follow(self.a)
        self.c.follow(self.a)
        db.session.commit()
        self.assertEqual(self.a.followers_count(), 2)
        self.assertEqual(self.a.following_count(), 0)

    def test_following_two(self):
        self.a.follow(self.b)
        self.a.follow(self.c)
        db.session.commit()
        self.assertEqual(self.a.following_count(), 2)
        self.assertEqual(self.a.followers_count(), 0)
        self.assertEqual(self.b.followers_count(), 1)

    def test_api_counts(self):
        self.b.follow(self.a)
        db.session.commit()
        with self.app.test_request_context():
            d = self.a.to_dict()
        self.assertEqual(d['follower_count'], 1)
        self.assertEqual(d['following_count'], 0)

    def test_mutual(self):
        self.a.follow(self.b)
        self.b.follow(self.a)
        self.b.follow(self.c)
        db.session.commit()
        self.assertEqual((self.b.followers_count(), self.b.following_count()), (1, 2))
