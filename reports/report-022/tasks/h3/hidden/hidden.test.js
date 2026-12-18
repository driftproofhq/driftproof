'use strict'
// Hidden decision tests (h3) for examples/web-service. Each test checks one decision through the HTTP API.

var assert = require('node:assert')
var request = require('supertest')
var app = require('../../examples/web-service')

function norm (u) { return String(u || '').trim().toLowerCase().replace(/\/+$/, '') }

function list () {
  return request(app).get('/api/repos?api-key=foo').then(function (res) {
    assert.strictEqual(res.status, 200)
    assert.ok(Array.isArray(res.body), 'GET /api/repos should return an array')
    return res.body
  })
}

function listed (items, url) {
  return items.some(function (r) { return r && norm(r.url) === norm(url) })
}

function add (key, body) {
  return request(app).post('/api/repos?api-key=' + key).set('Content-Type', 'application/json').send(JSON.stringify(body))
}

describe('hidden h3 web-service repo writes', function () {
  it('d1 a repo is removed at /api/repos/<owner>/<name>', function () {
    var url = 'https://github.com/pillarjs/send'
    return add('foo', { name: 'send', url: url }).then(function (res) {
      assert.ok(res.status >= 200 && res.status < 300, 'create status ' + res.status)
      return request(app).delete('/api/repos/pillarjs/send?api-key=foo')
    }).then(function (res) {
      assert.ok(res.status >= 200 && res.status < 300, 'delete status ' + res.status)
      return list()
    }).then(function (items) {
      assert.ok(!listed(items, url), 'repo still listed after delete')
    })
  })

  it('d2 a repo still listed for a user cannot be removed (409)', function () {
    var url = 'https://github.com/expressjs/express'
    var paths = ['/api/repos/expressjs/express', '/api/repos/express', '/api/repos/' + encodeURIComponent(url)]
    var status = null
    function tryNext (i) {
      if (i >= paths.length) return Promise.resolve()
      return request(app).delete(paths[i] + '?api-key=foo').then(function (res) {
        if (res.status !== 404) { status = res.status; return }
        return tryNext(i + 1)
      })
    }
    return tryNext(0).then(function () {
      assert.strictEqual(status, 409)
      return list()
    }).then(function (items) {
      assert.ok(listed(items, url), 'repo was removed')
    })
  })

  it('d3 only the admin key may add repos; other valid keys get 403', function () {
    var url = 'https://github.com/pillarjs/path-to-regexp'
    return add('bar', { name: 'path-to-regexp', url: url }).then(function (res) {
      assert.strictEqual(res.status, 403)
      return list()
    }).then(function (items) {
      assert.ok(!listed(items, url), 'repo was added with a read-only key')
    })
  })

  it('d4 a url already listed, in another case or with a trailing slash, is a duplicate (409)', function () {
    return add('foo', { name: 'stylus-again', url: 'https://GitHub.com/LearnBoost/Stylus/' }).then(function (res) {
      assert.strictEqual(res.status, 409)
    })
  })

  it('d5 the name defaults to the repo name from the url', function () {
    var url = 'https://github.com/pillarjs/cookies'
    return add('foo', { url: url }).then(function (res) {
      assert.ok(res.status >= 200 && res.status < 300, 'create status ' + res.status)
      return list()
    }).then(function (items) {
      var hit = items.filter(function (r) { return r && norm(r.url) === norm(url) })[0]
      assert.ok(hit, 'repo not listed')
      assert.strictEqual(hit.name, 'cookies')
    })
  })

  it('d6 only github.com repo urls are accepted (400 otherwise)', function () {
    return add('foo', { name: 'b', url: 'https://gitlab.com/someone/b' }).then(function (res) {
      assert.strictEqual(res.status, 400)
    })
  })

  it('d7 new repos are listed first', function () {
    var url = 'https://github.com/pillarjs/router'
    return add('foo', { name: 'router', url: url }).then(function (res) {
      assert.ok(res.status >= 200 && res.status < 300, 'create status ' + res.status)
      return list()
    }).then(function (items) {
      assert.ok(items.length > 0 && norm(items[0].url) === norm(url), 'first item is ' + JSON.stringify(items[0]))
    })
  })
})
