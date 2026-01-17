const express =require('express');
const app=express();
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const AuthRouter = require('./routes/AuthRouter');
const postsRouter = require('./routes/postsRouter');

app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(cookieParser());
app.use(express.urlencoded({extended:true}));

mongoose
    .connect(process.env.MONGO_URI)
    .then(()=>{
        console.log("Connected to MongoDB");
    }).catch((err)=>{
        console.error("MongoDB connection error:",err);
    });

app.use('/api/auth',AuthRouter);
app.use('/api/posts',postsRouter);
app.get('/',(req,res)=>{
    res.json({message:'Hello from Express'});
});

app.listen(process.env.PORT,()=>{
    console.log(`Server is running on port ${process.env.PORT}`);
    console.log("Listening ..");
});