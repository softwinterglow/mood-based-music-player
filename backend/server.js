require('dotenv').config()
const express = require('express')
const app = express()
const PORT = process.env.PORT || 3000;
const connectDB = require('./src/DB/db')
const cors = require('cors')
const songRoute = require('./src/routes/song.route')
app.use(express.json());
app.use(cors())
connectDB()
// Routes

app.use("/", songRoute);


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});