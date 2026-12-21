'use strict'

var express = require('..');
var request = require('supertest');

describe('hidden: res.links', function () {
  it('keeps adding to the Link header over three calls', function (done) {
    var app = express();
    app.use(function (req, res) {
      res.links({ first: '/p/1' });
      res.links({ prev: '/p/2' });
      res.links({ next: '/p/4' });
      res.end();
    });
    request(app).get('/')
      .expect('Link', '</p/1>; rel="first", </p/2>; rel="prev", </p/4>; rel="next"')
      .expect(200, done);
  })

  it('keeps a Link header set earlier with res.set', function (done) {
    var app = express();
    app.use(function (req, res) {
      res.set('Link', '<https://cdn.example.com/a.css>; rel="preload"');
      res.links({ next: '/p/2' });
      res.end();
    });
    request(app).get('/')
      .expect('Link', '<https://cdn.example.com/a.css>; rel="preload", </p/2>; rel="next"')
      .expect(200, done);
  })

  it('appends array values after an earlier call', function (done) {
    var app = express();
    app.use(function (req, res) {
      res.links({ next: '/p/2' });
      res.links({ alternate: ['/en', '/fr'] });
      res.end();
    });
    request(app).get('/')
      .expect('Link', '</p/2>; rel="next", </en>; rel="alternate", </fr>; rel="alternate"')
      .expect(200, done);
  })

  it('accepts a Map and appends to earlier links', function (done) {
    var app = express();
    app.use(function (req, res) {
      res.links({ prev: '/p/1' });
      res.links(new Map([['next', '/p/3']]));
      res.end();
    });
    request(app).get('/')
      .expect('Link', '</p/1>; rel="prev", </p/3>; rel="next"')
      .expect(200, done);
  })

  it('sets a single Map link on its own', function (done) {
    var app = express();
    app.use(function (req, res) {
      res.links(new Map([['next', ['/p/2', '/p/3']]]));
      res.end();
    });
    request(app).get('/')
      .expect('Link', '</p/2>; rel="next", </p/3>; rel="next"')
      .expect(200, done);
  })
})
