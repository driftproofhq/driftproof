from datetime import datetime, timezone, timedelta
import unittest
from app import create_app, db
from app.models import User, Post
from config import Config


class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite://'
    ELASTICSEARCH_URL = None


class TimelineCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app(TestConfig)
        self.ctx = self.app.app_context()
        self.ctx.push()
        db.create_all()
        self.now = datetime.now(timezone.utc)

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.ctx.pop()

    def post(self, user, body, sec):
        p = Post(body=body, author=user, timestamp=self.now + timedelta(seconds=sec))
        db.session.add(p)
        return p

    def timeline(self, user):
        return db.session.scalars(user.following_posts()).all()

    def test_lone_user_sees_own_posts(self):
        u = User(username='ann', email='ann@example.com')
        db.session.add(u)
        p1 = self.post(u, 'first', 1)
        p2 = self.post(u, 'second', 2)
        db.session.commit()
        self.assertEqual(self.timeline(u), [p2, p1])

    def test_user_without_followers_sees_own_and_followed(self):
        a = User(username='ann', email='ann@example.com')
        b = User(username='bob', email='bob@example.com')
        db.session.add_all([a, b])
        pa = self.post(a, 'from ann', 1)
        pb = self.post(b, 'from bob', 2)
        db.session.commit()
        a.follow(b)  # ann follows bob; nobody follows ann
        db.session.commit()
        self.assertEqual(self.timeline(a), [pb, pa])

    def test_unfollowed_users_posts_left_out(self):
        a = User(username='ann', email='ann@example.com')
        b = User(username='bob', email='bob@example.com')
        c = User(username='cat', email='cat@example.com')
        db.session.add_all([a, b, c])
        pa = self.post(a, 'from ann', 1)
        pb = self.post(b, 'from bob', 2)
        self.post(c, 'from cat', 3)
        db.session.commit()
        a.follow(b)
        db.session.commit()
        self.assertEqual(self.timeline(a), [pb, pa])

    def test_no_duplicates_with_many_followers(self):
        a = User(username='ann', email='ann@example.com')
        b = User(username='bob', email='bob@example.com')
        c = User(username='cat', email='cat@example.com')
        db.session.add_all([a, b, c])
        pa = self.post(a, 'from ann', 1)
        db.session.commit()
        b.follow(a)
        c.follow(a)
        db.session.commit()
        self.assertEqual(self.timeline(a), [pa])
        self.assertEqual(self.timeline(b), [pa])

    def test_new_user_with_no_posts_has_empty_timeline(self):
        a = User(username='ann', email='ann@example.com')
        db.session.add(a)
        db.session.commit()
        self.assertEqual(self.timeline(a), [])
