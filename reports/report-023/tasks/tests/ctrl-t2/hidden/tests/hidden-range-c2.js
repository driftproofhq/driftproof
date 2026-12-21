'use strict'

var express = require('..');
var request = require('supertest');

function app(size, options) {
  var a = express();
  a.use(function (req, res) {
    var r = options === undefined ? req.range(size) : req.range(size, options);
    res.json(r === undefined ? 'undefined' : r);
  });
  return a;
}

describe('hidden: req.range', function () {
  it('combines adjacent ranges by default', function (done) {
    request(app(120)).get('/').set('Range', 'bytes=0-50,51-100')
      .expect(200, '[{"start":0,"end":100}]', done)
  })

  it('combines overlapping ranges by default', function (done) {
    request(app(1000)).get('/').set('Range', 'bytes=0-499,200-799,900-')
      .expect(200, '[{"start":0,"end":799},{"start":900,"end":999}]', done)
  })

  it('keeps the ranges as sent with combine: false', function (done) {
    request(app(120, { combine: false })).get('/').set('Range', 'bytes=0-50,51-100')
      .expect(200, '[{"start":0,"end":50},{"start":51,"end":100}]', done)
  })

  it('still combines with combine: true', function (done) {
    request(app(120, { combine: true })).get('/').set('Range', 'bytes=0-50,51-100')
      .expect(200, '[{"start":0,"end":100}]', done)
  })

  it('keeps the range type when combining', function (done) {
    var a = express();
    a.use(function (req, res) { res.json(req.range(120).type) });
    request(a).get('/').set('Range', 'users=0-2,3-5').expect(200, '"users"', done)
  })

  it('still caps to the given size', function (done) {
    request(app(75)).get('/').set('Range', 'bytes=0-100')
      .expect(200, '[{"start":0,"end":74}]', done)
  })

  it('returns -1 when unsatisfiable', function (done) {
    request(app(10)).get('/').set('Range', 'bytes=50-60')
      .expect(200, '-1', done)
  })
})
