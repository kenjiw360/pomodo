from flask import Flask, Response
from run_local_cv import concentration_generator
import struct

app = Flask(__name__)

@app.route("/")
def stream_data():
    print("Should start streaming data...")
    
    generator = concentration_generator()

    def byte_generator():
        for concentration_index in generator:
            yield struct.pack(">f", concentration_index)  # Ensure data is yielded as bytes

    return Response(byte_generator(), mimetype="text/plain")

if __name__ == "__main__":
    app.run(threaded=False)