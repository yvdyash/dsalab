from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from sys import argv


class TestServer(ThreadingHTTPServer):
    # Browser contexts request many native ES modules in parallel.
    request_queue_size = 128


with TestServer(("127.0.0.1", int(argv[1])), SimpleHTTPRequestHandler) as server:
    server.serve_forever()
