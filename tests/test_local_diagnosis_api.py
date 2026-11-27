import io
import unittest

from PIL import Image

from local_diagnosis_api import (
    answer_question,
    classify_image,
    image_histogram_features,
)


class LocalDiagnosisApiTests(unittest.TestCase):
    def setUp(self):
        image = Image.new("RGB", (32, 24), (25, 160, 45))
        buffer = io.BytesIO()
        image.save(buffer, format="PNG")
        self.image_bytes = buffer.getvalue()

    def test_histogram_has_48_features_and_counts_every_pixel(self):
        features = image_histogram_features(self.image_bytes)

        self.assertEqual(features.shape, (1, 48))
        self.assertEqual(int(features.sum()), 32 * 24 * 3)

    def test_image_classification_returns_the_report_shape(self):
        diagnosis = classify_image(self.image_bytes, "en")

        self.assertTrue(diagnosis["isPlant"])
        self.assertTrue(diagnosis["crop"])
        self.assertTrue(diagnosis["disease"])
        self.assertIsInstance(diagnosis["treatment"], dict)
        self.assertEqual(diagnosis["source"], "Local PlantVillage KNN classifier")

    def test_common_photo_question_is_answered_in_requested_language(self):
        english = answer_question("How do I take a good photo?", "en")
        hindi = answer_question("अच्छी तस्वीर कैसे लें?", "hi")

        self.assertIn("daylight", english)
        self.assertIn("तस्वीर", hindi)

    def test_unknown_question_returns_a_local_service_disclosure(self):
        answer = answer_question("Can you help me plan my farm?", "mr")

        self.assertIn("क्लाउड AI", answer)


if __name__ == "__main__":
    unittest.main()
