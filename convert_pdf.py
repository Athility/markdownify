from markitdown import MarkItDown
import os

pdf_path = os.path.join("files", "Artificial Intelligence Minor Project - 1 (1).pdf")
output_path = os.path.join("files", "Artificial Intelligence Minor Project - 1 (1).md")

print(f"converting {pdf_path} to {output_path}...")

try:
    md = MarkItDown()
    result = md.convert(pdf_path)
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(result.text_content)
    print("conversion completed successfully!")
except Exception as e:
    print(f"error during conversion: {e}")
