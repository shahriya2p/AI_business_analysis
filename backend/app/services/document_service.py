import fitz  # PyMuPDF
import docx

def extract_text_from_txt(file_path: str) -> str:
    with open(file_path, "r", encoding="utf-8") as f:
        return f.read()

def extract_text_from_pdf(file_path: str) -> str:
    text = ""
    try:
        doc = fitz.open(file_path)
        for page in doc:
            text += page.get_text()
    except Exception as e:
        print(f"Error reading PDF: {e}")
    return text

def extract_text_from_docx(file_path: str) -> str:
    text = ""
    try:
        doc = docx.Document(file_path)
        text = "\n".join([para.text for para in doc.paragraphs])
    except Exception as e:
        print(f"Error reading DOCX: {e}")
    return text

def extract_text(file_path: str, mime_type: str) -> str | None:
    if "text/plain" in mime_type:
        return extract_text_from_txt(file_path)
    elif "application/pdf" in mime_type:
        return extract_text_from_pdf(file_path)
    elif "word" in mime_type or "document" in mime_type:
        return extract_text_from_docx(file_path)
    return None
