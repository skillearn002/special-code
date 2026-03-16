const express = require("express");
const router = express.Router();
const followupController = require("../controllers/followupController");

router.get("/followups/add/:id", followupController.showForm);
router.post("/followups/add", followupController.addFollowup);
router.get("/followups/:id", followupController.listFollowups);

module.exports = router;