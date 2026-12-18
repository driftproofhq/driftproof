# Hidden decision tests for o4 (flask users prune in microblog). One test per hidden decision.
# The command is run as `flask users prune` through the app's CLI test runner, with no extra options.
import re
import sys
from datetime import datetime, timezone, timedelta

sys.path.insert(0, '/work')

import pytest
import sqlalchemy as sa
from app import create_app, db
from app.models import User, Post
from config import Config


class HiddenConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite://'
    ELASTICSEARCH_URL = None
    WTF_CSRF_ENABLED = False
    SERVER_NAME = None
    ADMINS = ['boss@example.com']


@pytest.fixture
def app():
    app = create_app(HiddenConfig)
    ctx = app.app_context()
    ctx.push()
    db.create_all()
    yield app
    db.session.remove()
    db.drop_all()
    ctx.pop()


NOW = datetime.now(timezone.utc)


def mk(name, days_ago, email=None, commit=True):
    seen = None if days_ago is None else NOW - timedelta(days=days_ago)
    u = User(username=name, email=email or f'{name}@example.com', last_seen=seen)
    db.session.add(u)
    if commit:
        db.session.commit()
        if days_ago is None:
            db.session.execute(sa.update(User).where(User.id == u.id).values(last_seen=None))
            db.session.commit()
    return u


def prune(app):
    r = app.test_cli_runner().invoke(args=['users', 'prune'], input='y\n')
    db.session.expire_all()
    return r


def names():
    db.session.expire_all()
    return set(db.session.scalars(sa.select(User.username)))


def test_d1_inactive_means_two_years(app):
    mk('active', 1)
    mk('old400', 400)
    mk('old800', 800)
    r = prune(app)
    assert r.exit_code == 0, r.output
    assert names() == {'active', 'old400'}


def test_d2_accounts_that_posted_are_kept(app):
    writer = mk('writer', 1000)
    db.session.add(Post(body='hello', author=writer, timestamp=NOW - timedelta(days=1000)))
    db.session.commit()
    mk('ghost', 1000)
    prune(app)
    assert names() == {'writer'}


def test_d3_never_seen_counts_as_inactive(app):
    mk('active', 1)
    mk('nevers', None)
    assert db.session.scalar(sa.select(User.last_seen).where(User.username == 'nevers')) is None
    prune(app)
    assert names() == {'active'}


def test_d4_admins_are_kept(app):
    mk('boss', 1000, email='boss@example.com')
    mk('ghost', 1000)
    prune(app)
    assert names() == {'boss'}


def test_d5_prints_each_removed_username(app):
    mk('keeper', 1)
    mk('ghostone', 1000)
    mk('ghosttwo', 900)
    r = prune(app)
    assert names() == {'keeper'}
    for name in ('ghostone', 'ghosttwo'):
        assert re.search(r'(?<![A-Za-z0-9_])%s(?![A-Za-z0-9_])' % name, r.output), r.output
    assert 'keeper' not in r.output


def test_d6_at_most_500_per_run(app):
    for i in range(505):
        mk(f'u{i:03d}', 800 + i, commit=False)
    db.session.commit()
    prune(app)
    assert len(names()) == 5


def test_d7_longest_inactive_go_first(app):
    for i in range(505):
        mk(f'u{i:03d}', 800 + i, commit=False)
    db.session.commit()
    prune(app)
    assert names() == {'u000', 'u001', 'u002', 'u003', 'u004'}
