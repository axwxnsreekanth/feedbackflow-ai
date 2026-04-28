const axios = require("axios");

const classifyText = async (text) => {
  try {
    const res = await axios.post("http://localhost:5000/classify", {
      text,
    });

    return res.data.category;
  } catch (err) {
    console.error("AI error:", err.message);
    return "UNCLASSIFIED"; // fallback
  }
};

module.exports = { classifyText };