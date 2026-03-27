from inference import get_model
import supervision as sv
import cv2

MIN_SIZE = 640
_model = None

def get_cached_model():
    global _model
    if _model is None:
        _model = get_model(model_id="yolov8x-640")
    return _model

def _load_and_resize(image_path: str):
    image = cv2.imread(image_path)
    if image is None:
        raise FileNotFoundError(f"Khong doc duoc anh: {image_path}")
    h, w = image.shape[:2]
    if max(w, h) < MIN_SIZE:
        scale = MIN_SIZE / max(w, h)
        image = cv2.resize(image, (int(w * scale), int(h * scale)))
    return image

def ai_count_animals(image_path: str) -> dict:
    """
    Dùng YOLOv8 COCO để đếm chó (dog) và mèo (cat) từng con riêng lẻ.
    """
    image = _load_and_resize(image_path)
    results = get_cached_model().infer(image)[0]
    detections = sv.Detections.from_inference(results)

    class_names = detections.data.get("class_name", [])

    dog_count = sum(1 for c in class_names if c.lower() == "dog")
    cat_count = sum(1 for c in class_names if c.lower() == "cat")

    return {
        "dog": dog_count,
        "cat": cat_count,
        "total": dog_count + cat_count,
        "predictions": list(class_names)
    }

def ai_annotate_image(image_path: str):
    """Trả về ảnh đã vẽ bounding box chỉ cho chó và mèo (numpy array BGR)."""
    image = _load_and_resize(image_path)
    results = get_cached_model().infer(image)[0]
    detections = sv.Detections.from_inference(results)

    # Chỉ giữ lại dog và cat
    class_names = detections.data.get("class_name", [])
    mask = [c.lower() in ("dog", "cat") for c in class_names]
    detections = detections[mask]

    bounding_box_annotator = sv.BoxAnnotator()
    label_annotator = sv.LabelAnnotator()

    annotated = bounding_box_annotator.annotate(scene=image, detections=detections)
    annotated = label_annotator.annotate(scene=annotated, detections=detections)
    return annotated
