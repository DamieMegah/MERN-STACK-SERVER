const express = require("express"); 
// Import Express framework to create the server and define routes

const mongoose = require("mongoose"); 
// Import Mongoose to interact with MongoDB easily using models

const cors = require("cors"); 
// Import CORS middleware to allow cross-origin requests (from frontend React app)

const EmployeeModel = require("./models/Employee"); 
// Import the Mongoose model for employees (or users)

const bcrypt = require("bcrypt"); 
// Import bcrypt to hash passwords securely

const app = express(); 
// Initialize the Express app

app.use(express.json()); 
// Middleware to parse incoming JSON request bodies

app.use(cors()); 
// Enable CORS for all routes so frontend can call backend

mongoose.connect("mongodb://127.0.0.1:27017/employee"); 
// Connect to MongoDB on localhost, using the database named 'employee'

/* ================= LOGIN ROUTE ================= */
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body; 
    // Destructure email and password from the request body

    const user = await EmployeeModel.findOne({ email }); 
    // Search the database for a user with this email

    if (!user) {
      return res.status(404).json("User not registered"); 
      // If no user found, return 404 Not Found with a message
    }

    const isMatch = await bcrypt.compare(password, user.password); 
    // Compare provided password with hashed password in DB

    if (!isMatch) {
      return res.status(401).json("Wrong Password"); 
      // If passwords don’t match, return 401 Unauthorized
    }

    // If login successful, send structured JSON with success and user info
    res.json({
      success: true,
      user: {
        name: user.name,
        email: user.email
      }
    });

  } catch (err) {
    res.status(500).json(err); 
    // Catch any server or database error and return 500 Internal Server Error
  }
});

/* ================= REGISTER ROUTE ================= */
app.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body; 
    // Destructure name, email, password from request

    const existingUser = await EmployeeModel.findOne({ email }); 
    // Check if email already exists in DB

    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" }); 
      // If email exists, return 400 Bad Request with message
    }

    const hashedPassword = await bcrypt.hash(password, 10); 
    // Hash the password using bcrypt with salt rounds = 10

    const user = await EmployeeModel.create({
      name,
      email,
      password: hashedPassword
    }); 
    // Create a new user in the database with hashed password

    res.json({ message: "User registered successfully" }); 
    // Return success message

  } catch (err) {
    res.status(500).json({ message: "Server error" }); 
    // Catch any errors and return 500 Internal Server Error
  }
});

/* ================= START SERVER ================= */
app.listen(3000, () => {
  console.log("Server is running on port 3000"); 
  // Start server on port 3000 and log a message to terminal
});
