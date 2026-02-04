import pandas as pd

donors = pd.read_csv("donors.csv")  

# ------------------------------
# Recipient enters their details
# ------------------------------

recipient = {
    "A": "A*02:01",
    "B": "B*15:01",
    "C": "C*03:03",
    "DRB1": "DRB1*15:01",
    "DQB1": "DQB1*03:01",
    "BloodGroup": "A+",
    "Age": 30,
    "Gender": "Male",
    "Ethnicity": "Asian",
}
# ------------------------------
# Compute match score for each donor
# ------------------------------
matches = []

for idx, donor in donors.iterrows():
    # Count HLA allele matches
    hla_match_count = sum(
        donor[f"Donor_{gene}"] == recipient[gene] 
        for gene in ["A","B","C","DRB1","DQB1"]
    )
    # Blood group match
    blood_match = donor["BloodGroup"] == recipient["BloodGroup"]
    
    # Rule-based match score
    # 1 point per HLA match, +2 if blood matches
    match_score = hla_match_count + (2 if blood_match else 0)
    
    matches.append({
        "DonorID": donor["DonorID"],
        "HLA_Matches": hla_match_count,
        "BloodMatch": blood_match,
        "MatchScore": match_score,
        "Donor_Age": donor["Age"],
        "Donor_Gender": donor["Gender"],
        "Donor_Ethnicity": donor["Ethnicity"]
    })

# ------------------------------
# Top matched donors
# ------------------------------
matches_df = pd.DataFrame(matches)
top_donors = matches_df.sort_values(by="MatchScore", ascending=False).head(5)

print("✅ Top matched donors:")
print(top_donors)
