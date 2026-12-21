'use strict'

var express = require('..');
var request = require('supertest');

function app(offset) {
  var a = express();
  if (offset !== undefined) a.set('subdomain offset', offset);
  a.use(function (req, res) { res.send(req.subdomains) });
  return a;
}

describe('hidden: req.subdomains', function () {
  it('lists subdomains nearest the domain first', function (done) {
    request(app()).get('/').set('Host', 'a.b.c.example.com').expect(200, ['c', 'b', 'a'], done)
  })

  it('honours an offset of 3', function (done) {
    request(app(3)).get('/').set('Host', 'tobi.ferrets.example.co.uk').expect(200, ['ferrets', 'tobi'], done)
  })

  it('offset 0 returns the whole host reversed', function (done) {
    request(app(0)).get('/').set('Host', 'tobi.example.com').expect(200, ['com', 'example', 'tobi'], done)
  })

  it('a bare domain has no subdomains', function (done) {
    request(app()).get('/').set('Host', 'example.com').expect(200, [], done)
  })

  it('an IP address has no subdomains with the default offset', function (done) {
    request(app()).get('/').set('Host', '127.0.0.1').expect(200, [], done)
  })
})
