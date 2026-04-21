const { sql } = require("../src/config/db");
const bcrypt = require("bcrypt");

//
// 🔐 REGISTER
//
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // check if user already exists
    const existing = await sql.query`
      SELECT * FROM Users WHERE email = ${email}
    `;

    if (existing.recordset.length > 0) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 👇 role always USER (secure)
    const role = "USER";

    await sql.query`
      INSERT INTO Users (name, email, password, role)
      VALUES (${name}, ${email}, ${hashedPassword}, ${role})
    `;

    res.json({
      message: "User registered successfully"
    });

  } catch (err) {
    res.status(500).send(err.message);
  }
};


//
// 🔑 LOGIN
//
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await sql.query`
      SELECT * FROM Users WHERE email = ${email}
    `;

    if (result.recordset.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = result.recordset[0];

    // compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // 👇 include role in response
    res.json({
      message: "Login successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role   // ⭐ THIS IS IMPORTANT
      }
    });

  } catch (err) {
    res.status(500).send(err.message);
  }
};