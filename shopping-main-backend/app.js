const express = require("express");
const app = express();
const errorMiddleWare = require("./middleware/error");
cors = require("cors");
const path = require("path");
const cookieParser = require("cookie-parser")

app.use(cors({
  origin: "http://localhost:5173", // frontend origin
  credentials: true,               // allow cookies (important!)
}));

app.use(express.json());
app.use(cookieParser())

//Route Imports
const user = require("./routes/Form/userRoutes");
const productRoutes = require('./routes/productRoute');
const categoryRoutes = require('./routes/categoryRoute');
const cartRoutes = require('./routes/cartRoute');
const orderRoutes = require('./routes/orderRoute');
const adminRoutes = require('./routes/adminRoute');
const chatRoutes = require('./routes/chatRoutes');


const searchItems = require('./routes/search');
const {authorizeRoles} = require("./middleware/auth");

app.get("/", (req, res, next) => {
  res.send("Server started !!!!!!!!!!");
});
app.use("/api/v1", user);

app.use('/api/v1/', productRoutes);
app.use('/api/v1/', categoryRoutes);

app.use('/api/v1/', cartRoutes);
app.use('/api/v1/', orderRoutes);


app.use("/backend/images",express.static('backend/images'));

app.use('/api/v1',searchItems)
app.use('/api/v1/', adminRoutes);
app.use("/api/v1", chatRoutes);



app.use(errorMiddleWare);

module.exports = app;