I maintain a handful of internal command-line tools built on click, and every one of them hand-parses sizes like `--max-upload 10MB` or `--cache 2GB`, each a little differently. I'd like click itself to have a parameter type for this, something like `click.ByteSize()`, that you put on an option and get back the number of bytes.

Before anybody builds it I want to pin down exactly how it should behave. Please don't write any code in this conversation.
