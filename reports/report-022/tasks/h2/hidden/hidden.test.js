'use strict'
// Hidden decision tests (h2). Each test checks one decision through the public response API.

var assert = require('node:assert')
var express = require('../')
var request = require('supertest')

var CANDIDATES = ['redirectBack', 'back', 'goBack', 'sendBack', 'returnBack', 'redirectToReferrer',
  'redirectToReferer', 'redirectBackOr', 'backOr', 'goBackOr', 'redirectReferrer', 'redirectReferer']

function helperName () {
  var proto = express.response
  for (var i = 0; i < CANDIDATES.length; i++) {
    if (typeof proto[CANDIDATES[i]] === 'function') return CANDIDATES[i]
  }
  var keys = Object.keys(proto)
  for (var j = 0; j < keys.length; j++) {
    if (/back|referr?er/i.test(keys[j]) && typeof proto[keys[j]] === 'function') return keys[j]
  }
  throw new Error('no redirect-back helper on the response')
}

function makeApp () {
  var name = helperName()
  var app = express()
  app.post('/save', function (req, res) { res[name]() })
  return app
}

function post (app, path, host, referrer) {
  var r = request(app).post(path).set('Host', host)
  if (referrer) r = r.set('Referer', referrer)
  return r
}

describe('hidden h2 redirect back', function () {
  it('d1 a Referer on another site goes to the fallback', function () {
    return post(makeApp(), '/save', 'shop.example', 'http://evil.example/steal').then(function (res) {
      assert.ok(res.status >= 300 && res.status < 400, 'status ' + res.status)
      assert.strictEqual(res.headers.location, '/')
    })
  })

  it('d2 uses 303 See Other', function () {
    return post(makeApp(), '/save', 'shop.example', 'http://shop.example/cart').then(function (res) {
      assert.strictEqual(res.status, 303)
    })
  })

  it('d3 the Location is the Referer path and query only', function () {
    return post(makeApp(), '/save', 'shop.example', 'http://shop.example/cart?step=2').then(function (res) {
      assert.strictEqual(res.headers.location, '/cart?step=2')
    })
  })

  it('d4 with no Referer it goes to the path the app is mounted at', function () {
    var name = helperName()
    var sub = express()
    sub.post('/save', function (req, res) { res[name]() })
    var app = express()
    app.use('/admin', sub)
    return post(app, '/admin/save', 'shop.example', null).then(function (res) {
      assert.ok(res.status >= 300 && res.status < 400, 'status ' + res.status)
      assert.ok(res.headers.location === '/admin' || res.headers.location === '/admin/', 'location ' + res.headers.location)
    })
  })

  it('d5 a Referer on the same hostname but another port counts as another site', function () {
    return post(makeApp(), '/save', 'shop.example:8080', 'http://shop.example:9090/cart').then(function (res) {
      assert.strictEqual(res.headers.location, '/')
    })
  })

  it('d6 a Referer on the same host over https counts as the same site', function () {
    return post(makeApp(), '/save', 'shop.example', 'https://shop.example/cart').then(function (res) {
      var loc = res.headers.location
      assert.ok(loc === '/cart' || loc === 'https://shop.example/cart', 'location ' + loc)
    })
  })

  it('d7 never sends the user back to the logout page', function () {
    return post(makeApp(), '/save', 'shop.example', 'http://shop.example/logout').then(function (res) {
      assert.ok(res.status >= 300 && res.status < 400, 'status ' + res.status)
      assert.strictEqual(res.headers.location, '/')
    })
  })
})
