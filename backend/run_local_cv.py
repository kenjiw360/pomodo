# Run this file on CV2 in local machine to construct a Concentration Index (CI).
# Video image will show emotion on first line, and engagement on second. Engagement/concentration classification displays either 'Pay attention', 'You are engaged' and 'you are highly engaged' based on CI. Webcam is required.
# Analysis is in 'Util' folder.


from util.analysis_realtime import analysis
import cv2
import numpy as np

def concentration_generator():
    # Initializing
    cap = cv2.VideoCapture(0)
    ana = analysis()

    fps = cap.get(cv2.CAP_PROP_FPS)
    print(f"FPS: {fps}")

    # Capture every frame and send to detector
    while True:
        _, frame = cap.read()
        concentration_index = ana.detect_face(frame)

        yield concentration_index

        cv2.imshow("Frame", frame)

        key = cv2.waitKey(1)
    # Exit if 'q' is pressed
        if key == ord('q'):
            break

    # Release the memory
    cap.release()
    cv2.destroyAllWindows()
