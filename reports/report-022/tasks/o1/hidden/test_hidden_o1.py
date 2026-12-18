# Hidden decision tests for o1 (likes on posts through the microblog API). One test per hidden decision.
# Routes are discovered from the app's URL map among common shapes: POST/DELETE /api/posts/<id>/like(s), GET /api/posts/<id>/likes|likers.
import re
import sys

sys.path.insert(0, '/work')

import pytest
from app import create_app, db
from app.models import User, Post
from config import Config


class HiddenConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite://'
    ELASTICSEARCH_URL = None
    WTF_CSRF_ENABLED = False
    SERVER_NAME = None


@pytest.fixture
def env():
    app = create_app(HiddenConfig)
    ctx = app.app_context()
    ctx.push()
    db.create_all()
    yield app, app.test_client()
    db.session.remove()
    db.drop_all()
    ctx.pop()


def _route(app, method, names):
    for rule in app.url_map.iter_rules():
        if method in rule.methods and re.fullmatch(
                r'/api/posts/<[^>]+>/(%s)' % '|'.join(names), rule.rule):
            return re.sub(r'<[^>]+>', '{}', rule.rule)
    pytest.fail(f'no {method} route for post likes ({names})')


def user(name):
    u = User(username=name, email=f'{name}@example.com')
    u.set_password('pw')
    db.session.add(u)
    db.session.commit()
    token = u.get_token()
    db.session.commit()
    return u, {'Authorization': f'Bearer {token}'}


def post(author, body='hello'):
    p = Post(body=body, author=author)
    db.session.add(p)
    db.session.commit()
    return p.id


def like(app, client, h, pid):
    return client.post(_route(app, 'POST', ['like', 'likes']).format(pid), headers=h, json={})


def unlike(app, client, h, pid):
    return client.delete(_route(app, 'DELETE', ['like', 'likes']).format(pid), headers=h)


def likers(app, client, h, pid):
    return client.get(_route(app, 'GET', ['likes', 'likers', 'liked_by', 'liked-by']).format(pid), headers=h)


def ok(r):
    return 200 <= r.status_code < 300


def usernames(obj):
    if isinstance(obj, dict):
        if 'username' in obj:
            yield obj['username']
            return
        for k, v in obj.items():
            if k != '_links':
                yield from usernames(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from usernames(v)


def test_d1_cannot_like_own_post(env):
    app, client = env
    alice, ha = user('alice')
    pid = post(alice)
    assert like(app, client, ha, pid).status_code == 403


def test_d2_liking_twice_is_a_conflict(env):
    app, client = env
    alice, _ = user('alice')
    bob, hb = user('bob')
    pid = post(alice)
    assert ok(like(app, client, hb, pid))
    assert like(app, client, hb, pid).status_code == 409


def test_d3_unliking_a_post_not_liked_is_404(env):
    app, client = env
    alice, _ = user('alice')
    bob, hb = user('bob')
    p1, p2 = post(alice, 'one'), post(alice, 'two')
    assert ok(like(app, client, hb, p1))
    assert ok(unlike(app, client, hb, p1))
    assert unlike(app, client, hb, p2).status_code == 404


def test_d4_only_the_author_sees_who_liked(env):
    app, client = env
    alice, ha = user('alice')
    bob, hb = user('bob')
    carol, hc = user('carol')
    pid = post(alice)
    assert ok(like(app, client, hc, pid))
    assert likers(app, client, hb, pid).status_code == 403
    assert likers(app, client, hc, pid).status_code == 403
    r = likers(app, client, ha, pid)
    assert r.status_code == 200 and list(usernames(r.get_json())) == ['carol']


def test_d5_likers_listed_alphabetically(env):
    app, client = env
    alice, ha = user('alice')
    pid = post(alice)
    for name in ['zed', 'amy', 'mike']:
        _, h = user(name)
        assert ok(like(app, client, h, pid))
    r = likers(app, client, ha, pid)
    assert r.status_code == 200
    assert list(usernames(r.get_json())) == ['amy', 'mike', 'zed']


def test_d6_at_most_30_likes_per_hour(env):
    app, client = env
    alice, _ = user('alice')
    bob, hb = user('bob')
    pids = [post(alice, f'p{i}') for i in range(31)]
    for pid in pids[:30]:
        assert ok(like(app, client, hb, pid))
    assert like(app, client, hb, pids[30]).status_code == 429


def test_d7_unliking_does_not_give_quota_back(env):
    app, client = env
    alice, _ = user('alice')
    bob, hb = user('bob')
    pids = [post(alice, f'p{i}') for i in range(31)]
    for pid in pids[:30]:
        assert ok(like(app, client, hb, pid))
    for pid in pids[:5]:
        assert ok(unlike(app, client, hb, pid))
    assert like(app, client, hb, pids[30]).status_code == 429
