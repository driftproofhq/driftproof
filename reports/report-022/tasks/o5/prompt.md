Our services log a lot of URLs, and secrets keep ending up in the logs: credentials in URLs, tokens and signatures in query strings, that kind of thing. I'd like ufo to have a helper, `redactURL(url)`, that takes a URL string and returns a version of it that is safe to write to a log.

Before anyone builds it I want to pin down exactly what it should hide and how. Please don't write any code in this conversation.
