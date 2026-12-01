require('dotenv').config();
const express = require('express');

const connectDB = require('./database/db');

const eventRoutes = require('./event-routes/event-routes');

const authRoutes = require('./event-routes/auth-routes')

const cors = require('cors');

const app = express();

const port = process.env.PORT || 1997;


app.use(cors()); 

app.use(express.json());

// Sample route
app.use('/api/manageEvents', eventRoutes);

app.use('/api/auth',authRoutes)


// Connect to the database
try{
connectDB();

}
catch(error){
console.error("MonogoDB connection failed");
console.error(error)
}


const authenticateUser = require('./middleware/auth-middleware');

app.get('/api/auth/profile',authenticateUser,(req,res)=>{
  res.status(200).json({
    message:'Authenticated successfully',
    user:req.user
  })
})


// Start the server
app.listen(port, () => {
  console.log(`Server is running on ${port}`);
});