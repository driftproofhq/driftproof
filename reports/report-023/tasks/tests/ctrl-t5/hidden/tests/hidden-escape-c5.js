'use strict'

var express = require('..');
var request = require('supertest');

describe('hidden: json escape default', function () {
  it('is enabled by default', function () {
    var app = express();
    if (app.get('json escape') !== true) throw new Error('json escape is ' + app.get('json escape'));
  })

  it('escapes HTML-sniffing characters in res.json by default', function (done) {
    var app = express();
    app.use(function (req, res) { res.json({ '&': '<script>' }) });
    request(app).get('/').expect(200, '{"\\u0026":"\\u003cscript\\u003e"}', done)
  })

  it('escapes in res.jsonp by default', function (done) {
    var app = express();
    app.use(function (req, res) { res.jsonp({ a: '</b>' }) });
    request(app).get('/?callback=cb').expect(200, /cb\(\{"a":"\\u003c\/b\\u003e"\}\);/, done)
  })

  it('can be turned off', function (done) {
    var app = express();
    app.disable('json escape');
    app.use(function (req, res) { res.json({ '&': '<script>' }) });
    request(app).get('/').expect(200, '{"&":"<script>"}', done)
  })

  it('parses to the same value', function (done) {
    var app = express();
    app.use(function (req, res) { res.json({ html: '<a href="x">&amp;</a>' }) });
    request(app).get('/').expect(200).end(function (err, res) {
      if (err) return done(err);
      if (JSON.parse(res.text).html !== '<a href="x">&amp;</a>') return done(new Error('value changed'));
      done();
    })
  })

  it('leaves plain values untouched', function (done) {
    var app = express();
    app.use(function (req, res) { res.json({ name: 'tobi' }) });
    request(app).get('/').expect(200, '{"name":"tobi"}', done)
  })
})
