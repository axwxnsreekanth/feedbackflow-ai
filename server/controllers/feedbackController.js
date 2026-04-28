const { sql } = require("../src/config/db");
const { classifyText } = require("../src/config/aiService")

// Generate ID
const generateId = () => "FB" + Math.floor(100000 + Math.random() * 900000);

// ✅ Create Feedback
exports.createFeedback = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    const feedbackId = generateId();

    // 🤖 call AI service
    const category = await classifyText(message);

    await sql.query`
      INSERT INTO Feedback (feedback_id, name, email, message, category)
      VALUES (${feedbackId}, ${name}, ${email}, ${message}, ${category})
    `;

    res.json({
      id: feedbackId,
      message: "Feedback submitted successfully",
    });

  } catch (err) {
    res.status(500).send(err.message);
  }
};

// ✅ Get Feedback by ID
exports.getFeedbackById = async (req, res) => {
  try {
    const result = await sql.query`
      SELECT * FROM Feedback WHERE feedback_id = ${req.params.id}
    `;

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).send(err.message);
  }
};

// ✅ Get Feedback by email
exports.getFeedbackByEmail = async (req, res) => {
  try {
    const result = await sql.query`
      SELECT * FROM Feedback WHERE email= ${req.params.email}
    `;

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json(result.recordset);
  } catch (err) {
    res.status(500).send(err.message);
  }
};

exports.getFeedbacks = async (req, res) => {
  try {
    const result = await sql.query`
      SELECT * FROM Feedback
    `;

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json(result.recordset);
  } catch (err) {
    res.status(500).send(err.message);
  }
};

exports.respondToFeedback = async (req, res) => {
  try {
    const { response, status } = req.body;
    const feedbackId = req.params.feedbackid;

    await sql.query`
      UPDATE Feedback
      SET response = ${response}, status = ${status}
      WHERE feedback_id = ${feedbackId}
    `;

    res.json({ message: "Feedback updated successfully" });

  } catch (err) {
    res.status(500).send(err.message);
  }
};