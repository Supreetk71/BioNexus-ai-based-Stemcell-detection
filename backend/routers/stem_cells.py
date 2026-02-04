from fastapi import APIRouter, UploadFile, File, HTTPException
import pandas as pd
from services.matching_service import generate_matches_from_dataframe


router = APIRouter(prefix="/api/upload", tags=["stem-cells"])


@router.post("/stem-cells")
async def upload_stem_cells(file: UploadFile = File(...)):
    try:
        df = pd.read_csv(file.file)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid CSV: {exc}")

    matches = generate_matches_from_dataframe(df, sample_type="stem-cells", max_results=5)
    return {
        "message": "AI Analysis Complete",
        "matches": matches,
    }



