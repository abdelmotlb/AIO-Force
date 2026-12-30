
import os
import sys
import tempfile
from pathlib import Path

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

# ==========================================
# Offline model configuration
# ==========================================

if getattr(sys, "frozen", False):
    model_cache = Path(sys._MEIPASS) / "hf-cache"
    os.environ["HF_HOME"] = str(model_cache)
    os.environ["HF_HUB_OFFLINE"] = "1"

# ==========================================
# Load OCR model
# ==========================================

from waraqa import Waraqa

print("Loading Waraqa model...")

ocr = Waraqa.from_hub("v1")

print("Waraqa model loaded successfully!")

# ==========================================
# FastAPI application
# ==========================================

app = FastAPI(
    title="Arabic OCR Service",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:1420",
        "http://localhost:1420",
        "http://localhost:5173",
        "tauri://localhost",
        "http://tauri.localhost",
        "https://tauri.localhost",
    ],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

@app.get("/health")
def health():
    return {
        "status": "running",
        "engine": "Waraqa"
    }


@app.post("/ocr")
async def extract_text(file: UploadFile = File(...)):

    allowed_types = {
        "image/png": ".png",
        "image/jpeg": ".jpg",
        "image/webp": ".webp"
    }

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only PNG, JPG and WEBP images are supported"
        )

    temp_path = None

    try:
        image_bytes = await file.read()

        if not image_bytes:
            raise HTTPException(
                status_code=400,
                detail="Empty image"
            )

        if len(image_bytes) > 15 * 1024 * 1024:
            raise HTTPException(
                status_code=413,
                detail="Image exceeds 15 MB"
            )

        with tempfile.NamedTemporaryFile(
            suffix=allowed_types[file.content_type],
            delete=False
        ) as temp:
            temp.write(image_bytes)
            temp_path = temp.name

        result = ocr.read(temp_path)

        print("WARAQA RESULT:", result)

        return {
            "success": True,
            "text": result
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)


# ==========================================
# Start server
# ==========================================

if __name__ == "__main__":

    print("Starting Arabic OCR API...")

    uvicorn.run(
        app,
        host="0.0.0.0",
        port=5051,
        log_level="warning"
    )
