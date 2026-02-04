import pandas as pd
import numpy as np
import pickle
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
from xgboost import XGBClassifier

# ----------------------------
# Load donor database
# ----------------------------
donors = pd.read_csv("donors.csv")

# ----------------------------
# Helper: Compute features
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
    return [blood_match, age_diff, hla_matches]

# ----------------------------
# Step 1: Generate synthetic training pairs
# ----------------------------
def generate_training_pairs(donors, n=5000):
    X, y = [], []
    
    # allele pools (from donors dataset)
    HLA_A = donors["Donor_A"].unique()
    HLA_B = donors["Donor_B"].unique()
    HLA_C = donors["Donor_C"].unique()
    HLA_DRB1 = donors["Donor_DRB1"].unique()
    HLA_DQB1 = donors["Donor_DQB1"].unique()
    BLOOD_GROUPS = donors["BloodGroup"].unique()

    for _ in range(n):
        donor = donors.sample(1).iloc[0]
        recipient = {
            "A": np.random.choice(HLA_A),
            "B": np.random.choice(HLA_B),
            "C": np.random.choice(HLA_C),
            "DRB1": np.random.choice(HLA_DRB1),
            "DQB1": np.random.choice(HLA_DQB1),
            "blood": np.random.choice(BLOOD_GROUPS),
            "age": np.random.randint(18, 75)
        }

        features = compute_features(donor, recipient)

        # Label: match if blood same + ≥3 HLA + age_diff < 20
        label = int(features[0] == 1 and features[2] >= 3 and features[1] < 20)

        X.append(features)
        y.append(label)

    return np.array(X), np.array(y)

# ----------------------------
# Step 2: Prepare training data
# ----------------------------
X, y = generate_training_pairs(donors, n=5000)

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# ----------------------------
# Step 3: Train model
# ----------------------------
model = XGBClassifier(use_label_encoder=False, eval_metric="logloss")
model.fit(X_train, y_train)

# ----------------------------
# Step 4: Evaluate
# ----------------------------
y_pred = model.predict(X_test)
print("✅ Model Performance:")
print(classification_report(y_test, y_pred))

# ----------------------------
# Step 5: Save trained model
# ----------------------------
with open("model.pkl", "wb") as f:
    pickle.dump(model, f)

print("🎉 Model trained and saved as model.pkl")
