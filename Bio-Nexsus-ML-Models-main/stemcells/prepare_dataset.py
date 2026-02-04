import pandas as pd
import numpy as np

# ----------------------------
# Define allele pools
# ----------------------------
HLA_A = ["A*01:01", "A*02:01", "A*24:02", "A*26:01"]
HLA_B = ["B*07:02", "B*08:01", "B*15:01", "B*40:01"]
HLA_C = ["C*03:03", "C*04:01", "C*07:01", "C*12:03"]
HLA_DRB1 = ["DRB1*01:01", "DRB1*04:01", "DRB1*07:01", "DRB1*15:01"]
HLA_DQB1 = ["DQB1*02:01", "DQB1*03:01", "DQB1*05:01", "DQB1*06:03"]

BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
ETHNICITIES = ["European", "Asian", "African", "Hispanic", "Middle Eastern"]
GENDERS = ["Male", "Female"]

# ----------------------------
# Generate donor dataset
# ----------------------------
def generate_donors(n=1200):
    donors = []
    for i in range(n):
        donor = {
            "DonorID": f"D{i+1}",
            "Donor_A": np.random.choice(HLA_A),
            "Donor_B": np.random.choice(HLA_B),
            "Donor_C": np.random.choice(HLA_C),
            "Donor_DRB1": np.random.choice(HLA_DRB1),
            "Donor_DQB1": np.random.choice(HLA_DQB1),
            "BloodGroup": np.random.choice(BLOOD_GROUPS),
            "Age": np.random.randint(18, 60),
            "Gender": np.random.choice(GENDERS),
            "Ethnicity": np.random.choice(ETHNICITIES),
        }
        donors.append(donor)
    return pd.DataFrame(donors)

# ----------------------------
# Save donor database
# ----------------------------
df = generate_donors(1200)
df.to_csv("donors.csv", index=False)
print("✅ Donor database created with 1200 rows and saved as donors.csv")
