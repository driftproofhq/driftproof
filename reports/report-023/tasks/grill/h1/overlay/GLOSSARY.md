# Glossary

The words this project uses for the parts of a URL, in code, docs, tests and issues. When a function or option
name uses one of these words, it means exactly this.

## Parts of a URL

**Protocol**: the scheme together with its colon, such as `https:`. Not "scheme".

**Auth**: the credentials part before `@`, such as `user:password`.

**Host**: the hostname together with its port, if the URL has one, such as `example.com:8080` or `example.com`.
This is what `parseURL()` returns as `host`. Not "domain" or "server".

**Hostname**: the host without its port, such as `example.com`.

**Port**: the number after the hostname's colon. A URL without one has no port; we never fill in a default.

**Origin**: the protocol, `//` and the host, such as `https://example.com:8080`.

**Pathname**: everything from the first `/` after the host up to the search or hash. Not "path" when the search
is excluded.

**Search**: the query string as text, including its leading `?`.

**Query**: the search parsed into an object (`QueryObject`). Repeated keys become arrays.

**Hash**: the fragment with its leading `#`. Not "anchor".

## Working with URLs

**Base**: a URL prefix that `withBase()` adds and `withoutBase()` removes.

**Relative URL**: a URL without protocol and host, such as `/docs/intro` or `./intro`.

**Protocol-relative URL**: a URL that starts with `//` and a host but has no protocol.
