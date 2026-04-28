from flask import Flask, request, jsonify
import pickle

app = Flask(__name__)

# load model
model = pickle.load(open("model.pkl", "rb"))
vectorizer = pickle.load(open("vectorizer.pkl", "rb"))

@app.route('/classify', methods=['POST'])
def classify():
    data = request.get_json()
    text = data['text']

    X = vectorizer.transform([text])
    prediction = model.predict(X)[0]

    return jsonify({
        "category": prediction
    })

if __name__ == '__main__':
    app.run(port=5000)