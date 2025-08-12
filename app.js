const express = require('express');
// const { init } = require('express/lib/application');
const path = require('path');

const {open} = require('sqlite');
const sqlite3 = require('sqlite3');
const app = express();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
app.use(express.json());

const dbPath = path.join(__dirname, 'batteryManagement.db');
let db = null;

const initializeDatabase = async () => {
    try {
        db = await open({
        filename: dbPath,
        driver: sqlite3.Database
        });
        app.listen(3000, () => {
            console.log("Server is running on http://localhost:3000");
        })
    } catch (error) {
        console.error("Error connecting to the database:", error);
        process.exit(1);
    }
};

initializeDatabase();

app.post("/login", async (request, response) => {
  const { username, password } = request.body;
  const selectUserQuery = `SELECT * FROM users WHERE username = '${username}'`;
  const dbUser = await db.get(selectUserQuery);
  if (dbUser === undefined) {
    response.status(400);
    response.send("Invalid User");
  } else {
    const isPasswordMatched = await bcrypt.compare(password, dbUser.password);
    if (isPasswordMatched === true) {
      const payload = {
        username: username,
      };
      const jwtToken = jwt.sign(payload, "MY_SECRET_TOKEN");
      response.send({ jwtToken });
    } else {
      response.status(400);
      response.send("Invalid Password");
    }
  }
});

const authenticateToken = (request, response, next) => {
  let jwtToken;
  const authHeader = request.headers["authorization"];
  if (authHeader !== undefined) {
    jwtToken = authHeader.split(" ")[1];
  }
  if (jwtToken === undefined) {
    response.status(401);
    response.send("Invalid JWT Token");
  } else {
    jwt.verify(jwtToken, "MY_SECRET_TOKEN", async (error, payload) => {
      if (error) {
        response.status(401);
        response.send("Invalid JWT Token");
      } else {
        request.username = payload.username;
        next();
      }
    });
  }
};

app.post('/api/battery/data', authenticateToken, async (req, res) => {
    // console.log("Received body:", req.body); // Add this line
    const { battery_id, voltage, current, temperature, time } = req.body;
    // console.log("Extracted values:", { batteryId, voltage, current, temperature, time }); // Add this line
    
    try {
        const query = `INSERT INTO battery_data (battery_id, voltage, current, temperature, time) VALUES (?, ?, ?, ?, ?)`;
        await db.run(query, [battery_id, voltage, current, temperature, time]);
        res.status(201).send("Battery data added successfully");
    } catch (error) {
        console.error("Error inserting battery data:", error);
        res.status(500).send("Internal Server Error");
    }
});

app.get('/api/battery/:id', authenticateToken, async(req, res) => {
    const batteryId = req.params.id;
    try {
        const query = `SELECT * FROM battery_data WHERE battery_id = ?`;
        const batteryData = await db.get(query, [batteryId]);
        if (batteryData) {
            res.status(200).json(batteryData);
        } else {
            res.status(404).send("Battery data not found");
        }
    } catch (error) {
        console.error("Error fetching battery data:", error);
        res.status(500).send("Internal Server Error");
    }
});

app.get('/api/battery/:id/:field', authenticateToken, async(req, res) => {
    const batteryId = req.params.id;
    const field = req.params.field;
    try {
        const query = `SELECT ${field} FROM battery_data WHERE battery_id = ?`;
        const result = await db.get(query, [batteryId]);
        if (result) {
            res.status(200).json(result);
        } else {
            res.status(404).send("Battery data not found");
        }
    } catch (error) {
        console.error("Error fetching battery data:", error);
        res.status(500).send("Internal Server Error");
    }
});

app.get('/api/battery/:id/:field', authenticateToken, async(req, res) => {
    const batteryId = req.params.id;
    const field = req.params.field;
    const start = req.query.start;
    const end = req.query.end;

    try {
        let query = `SELECT ${field} FROM battery_data WHERE battery_id = ?`;
        if (start && end) {
            query += ` AND time BETWEEN ? AND ?`;
            const results = await db.all(query, [batteryId, start, end]);
            res.status(200).json(results);
        } else {
            const result = await db.get(query, [batteryId]);
            if (result) {
                res.status(200).json(result);
            } else {
                res.status(404).send("Battery data not found");
            }
        }
    } catch (error) {
        console.error("Error fetching battery data:", error);
        res.status(500).send("Internal Server Error");
    }
});