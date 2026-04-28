from flask import Flask, request, jsonify

app = Flask(__name__)

# simple rule-based (we upgrade later)
def predict_category(text):
    text = text.lower()

    if "delay" in text or "late" in text:
        return "Delivery Delay"
    elif "payment" in text or "money" in text:
        return "Payment Issue"
    elif "broken" in text or "damage" in text:
        return "Product Issue"
    else:
        return "General"

@app.route('/classify', methods=['POST'])
def classify():
    data = request.get_json()
    text = data['text']

    category = predict_category(text)

    return jsonify({
        "category": category
    })

if __name__ == '__main__':
    app.run(port=5000)