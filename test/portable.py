"""Serve the portable editor. No inference or application backend."""
import os
import runpy
from functools import partial
from threading import Thread
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

with ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='dist')) as server:
    Thread(target=server.serve_forever,daemon=True).start()
    os.environ['TEST_URL']='http://127.0.0.1:%d/Athanor.html'%server.server_port
    runpy.run_path('test/monsoon.py')
    runpy.run_path("test/motion.py")
    runpy.run_path("test/thread.py")
    runpy.run_path('test/vesper.py')
    runpy.run_path('test/physis.py')
    runpy.run_path('test/amphion.py')
    runpy.run_path("test/nereid.py")
    runpy.run_path("test/orpheus.py")
    server.shutdown()
