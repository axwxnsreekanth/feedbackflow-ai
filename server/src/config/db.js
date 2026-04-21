const sql = require("mssql");

const config = {
  user: "sa", // your username
  password: "sa@1234",
  server: "localhost",
  database: "FeedbackFlow",
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

const connectDB = async () => {
  try {
    await sql.connect(config);
    console.log("Connected to SQL Server");
  } catch (err) {
    console.error("DB connection failed:", err);
  }
};

module.exports = { sql, connectDB };