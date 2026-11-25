from paddleocr import PPStructureV3

pipeline = PPStructureV3(lang="en")

file_path = r"C:\Users\khach\Downloads\IMG_20230330_183837.jpg"

results = pipeline.predict(input=file_path)

for index, result in enumerate(results):
    print(f"\n--- PAGE {index + 1} ---")

    print(result.markdown)