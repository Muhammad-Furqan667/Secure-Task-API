const express = require("express");
const router = express.Router();
const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
} = require("../controllers/task.controller");
const { protect } = require("../middleware/auth.middleware");

// All task routes are protected
router.use(protect);

router.route("/").post(createTask).get(getTasks);
router.route("/:id").patch(updateTask).delete(deleteTask);

module.exports = router;
