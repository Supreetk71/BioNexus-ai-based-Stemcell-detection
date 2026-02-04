from fastapi import FastAPI
from pydantic import BaseModel
from xgboost import XGBClassifier
import numpy as np

# ----------------------------
# Load the trained model
# ----------------------------
model = XGBClassifier()
model.load_model("model_bloodcells.json")   # <-- No pickle here!

# ----------------------------
# Define request schema
# ----------------------------
class Recipient(BaseModel):
    A: str
    B: str
    C: str
    DRB1: str
    DQB1: str
    blood: str
    age: int
    rbc: float
    platelets: int
    mcv: float

# ----------------------------
# FastAPI app
# ----------------------------
app = FastAPI()

@app.get("/")
def home():
    return {"message": "Blood Cells Matching API is running 🚀"}

@app.post("/predict")
def predict(recipient: Recipient):
    # Features must follow same order as in training
    features = [
        int(1),  # Placeholder for blood_match, computed separately in training
        0,       # age_diff not used directly (since we don’t have donor info here)
        0,       # hla_matches (depends on donor)
        recipient.rbc,
        recipient.platelets,
        recipient.mcv
    ]
    prediction = model.predict(np.array([features]))[0]
    return {"prediction": int(prediction)}
