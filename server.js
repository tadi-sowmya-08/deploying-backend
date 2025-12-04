const express = require("express");
const path = require("path");
const { open } = require("sqlite");
const sqlite3 = require("sqlite3");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const dbPath = path.join(__dirname, "task.db"); 
let db = null;

// Initialize DB and Server
const initializeDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });

    app.listen(3000, () =>
      console.log("Server Running at http://localhost:3000/")
    );
  } catch (e) {
    console.log(`DB Error: ${e.message}`);
    process.exit(1);
  }
};

initializeDBAndServer();  



app.get("/tasks/", async (request, response) => {
  const getTasksQuery = `SELECT * FROM task ORDER BY id;`;
  const tasksArray = await db.all(getTasksQuery);
  response.send(tasksArray);
});


app.post("/tasks/", async (request, response) => {
  const { title, description } = request.body;
  const addTaskQuery = `
    INSERT INTO task (title, description)
    VALUES (?, ?);
  `;
  const dbResponse = await db.run(addTaskQuery, [title, description]);
  response.send({ id: dbResponse.lastID });
});


app.put("/tasks/:taskId/", async (request, response) => {
  const { taskId } = request.params;
  const { status } = request.body;
  const updateTaskQuery = `
    UPDATE task
    SET status = ?
    WHERE id = ?;
  `;
  await db.run(updateTaskQuery, [status, taskId]);
  response.send("Task Updated Successfully");
});


app.delete("/tasks/:taskId/", async (request, response) => {
  const { taskId } = request.params;
  const deleteTaskQuery = `
    DELETE FROM task WHERE id = ?;
  `;
  await db.run(deleteTaskQuery, [taskId]);
  response.send("Task Deleted Successfully");
});

