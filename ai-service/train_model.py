import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
import pickle

# sample dataset (we'll improve later)
data = {
    "text": [
        "My order is delayed",
        "Payment failed but money deducted",
        "Product arrived damaged",
        "Customer support not responding",
        "Late delivery again",
        "Refund not processed",
        "Item is broken",
        "Very bad service"
    ],
    "category": [
        "Delivery Delay",
        "Payment Issue",
        "Product Issue",
        "Service Complaint",
        "Delivery Delay",
        "Payment Issue",
        "Product Issue",
        "Service Complaint"
    ]
}

df = pd.DataFrame(data)

# convert text → numbers
vectorizer = TfidfVectorizer()
X = vectorizer.fit_transform(df["text"])

# train model
model = LogisticRegression()
model.fit(X, df["category"])

# save model + vectorizer
pickle.dump(model, open("model.pkl", "wb"))
pickle.dump(vectorizer, open("vectorizer.pkl", "wb"))

print("Model trained and saved")