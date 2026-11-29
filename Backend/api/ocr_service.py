
from functools import lru_cache
from paddleocr import PPStructureV3


@lru_cache(maxsize=1)
def get_ocr_pipeline():
    return PPStructureV3(
        lang="en",
        use_doc_orientation_classify=True,
        use_doc_unwarping=True,
        use_textline_orientation=True,
    )



def extract_document(file_path):
    start = time.time()

    print("Initializing OCR pipeline...")

    pipeline = get_ocr_pipeline()

    print(f"Pipeline ready: {time.time() - start:.2f} seconds")

    print("Starting OCR prediction...")

    ocr_start = time.time()
    results = pipeline.predict(input=file_path)

    print(f"OCR prediction completed: {time.time() - ocr_start:.2f} seconds")

    extracted_pages = []

    for result in results:
        markdown = result.markdown or {}

        extracted_pages.append({
            "text": markdown.get("markdown_texts", ""),
        })

    print(f"Total processing time: {time.time() - start:.2f} seconds")

    return extracted_pages