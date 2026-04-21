const express = require("express");
const router = express.Router();
const controller = require("../controllers/feedbackController");

router.post("/feedback", controller.createFeedback);
router.get("/feedback/:id", controller.getFeedbackById);
router.get("/feedback/email/:email", controller.getFeedbackByEmail);
router.get("/feedback", controller.getFeedbacks);
router.put("/feedback/:feedbackid/respond", controller.respondToFeedback);

module.exports = router;