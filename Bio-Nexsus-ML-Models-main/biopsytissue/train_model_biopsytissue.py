import pandas as pd
import numpy as np
import pickle
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
from xgboost import XGBClassifier

# ----------------------------
# Load donor DB
# ----------------------------
donors = pd.read_csv("donors_tissue.csv")

# ----------------------------
# Feature extraction
# ----------------------------
def compute_features(donor, recipient):
    hla_matches = sum([
        donor["Donor_A"] == recipient["A"],
        donor["Donor_B"] == recipient["B"],
        donor["Donor_C"] == recipient["C"],
        donor["Donor_DRB1"] == recipient["DRB1"],
        donor["Donor_DQB1"] == recipient["DQB1"]
    ])
    blood_match = int(donor["BloodGroup"] == recipient["blood"])
    age_diff = abs(donor["Age"] - recipient["age"])
    # tissue-specific: viability score (closer to 1 = better)
    viability = donor["ViabilityScore"]
    return [blood_match, age_diff, hla_matches, viability]

# ----------------------------
# Generate synthetic training pairs
# ----------------------------
def generate_pairs(donors, n=4000):
    X, y = [], []
    for _ in range(n):
        donor = donors.sample(1).iloc[0]
        recipient = {
            "A": np.random.choice(donors["Donor_A"]),
            "B": np.random.choice(donors["Donor_B"]),
            "C": np.random.choice(donors["Donor_C"]),
            "DRB1": np.random.choice(donors["Donor_DRB1"]),
            "DQB1": np.random.choice(donors["Donor_DQB1"]),
            "blood": np.random.choice(donors["BloodGroup"]),
            "age": np.random.randint(18, 75)
        }
        features = compute_features(donor, recipient)
        label = int(features[0] == 1 and features[2] >= 3 and features[1] < 20 and features[3] > 0.7)
        X.append(features)
        y.append(label)
    return np.array(X), np.array(y)

# ----------------------------
# Train model
# ----------------------------
X, y = generate_pairs(donors, n=4000)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = XGBClassifier(use_label_encoder=False, eval_metric="logloss")
model.fit(X_train, y_train)

print("✅ Tissue Biopsy Model Performance:")
print(classification_report(y_test, model.predict(X_test)))

with open("model_tissue.pkl", "wb") as f:
    pickle.dump(model, f)

print("🎉 Saved as model_tissue.pkl")
