# ----------------------------
# Import libraries
# ----------------------------
import pandas as pd
import numpy as np

# ----------------------------
# Load donor dataset
# ----------------------------
donors = pd.read_csv("donors.csv")

# ----------------------------
# Enter recipient details
# ----------------------------
recipient = {
    "A": "A*03:02",
    "B": "B*07:02",
    "C": "C*03:03",
    "DRB1": "DRB1*04:01",
    "DQB1": "DQB1*06:03",
    "blood": "AB+",
    "age": 33
}

# ----------------------------
# Function: compute features
# ----------------------------
def compute_features(donor, recipient):
    # Binary HLA matches
    A_match = int(donor["Donor_A"] == recipient["A"])
    B_match = int(donor["Donor_B"] == recipient["B"])
    C_match = int(donor["Donor_C"] == recipient["C"])
    DRB1_match = int(donor["Donor_DRB1"] == recipient["DRB1"])
    DQB1_match = int(donor["Donor_DQB1"] == recipient["DQB1"])
    
    # Blood group match
    blood_match = int(donor["BloodGroup"] == recipient["blood"])
    
    # Age difference
    age_diff = abs(donor["Age"] - recipient["age"])
    
    return np.array([blood_match, A_match, B_match, C_match, DRB1_match, DQB1_match, age_diff])

# ----------------------------
# Compute features for all donors
# ----------------------------
X = np.array([compute_features(donor, recipient) for idx, donor in donors.iterrows()])

# ----------------------------
# Compute distance (smaller = better match)
# ----------------------------
# Weights can be adjusted: blood=5, HLA=1 each, age_diff=0.1
distances = (5*(1 - X[:,0])        # penalize blood mismatch
             + 1*(1 - X[:,1])      # A mismatch
             + 1*(1 - X[:,2])      # B mismatch
             + 1*(1 - X[:,3])      # C mismatch
             + 1*(1 - X[:,4])      # DRB1 mismatch
             + 1*(1 - X[:,5])      # DQB1 mismatch
             + 0.1*X[:,6])         # age difference

donors["Distance"] = distances

# ----------------------------
# Retrieve top 10 nearest donors
# ----------------------------
top_donors = donors.sort_values("Distance").head(1)

# ----------------------------
# Display results
# ----------------------------
print("🎯 Top 10 donor matches:")
print(top_donors[[
    "DonorID","Donor_A","Donor_B","Donor_C","Donor_DRB1","Donor_DQB1",
    "BloodGroup","Age","Gender","Ethnicity","Distance"
]])
