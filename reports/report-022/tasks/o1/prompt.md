I run a small community on microblog, and we're building a mobile app on top of its API. The thing people keep asking for is likes. I'd like users to be able to like and unlike posts through the API: roughly `POST /api/posts/<id>/like` to like a post, `DELETE` on the same URL to unlike it, and `GET /api/posts/<id>/likes` to see who liked a post.

Before anyone builds it I want to pin down the details. Please don't write any code in this conversation.
