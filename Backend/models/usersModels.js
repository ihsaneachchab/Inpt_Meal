const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, 'Full name is required'],
        trim: true,
        minlength: 3
    },

    matricule: {
        type: String,
        required: [true, 'Matricule is required'],
        unique: true,
        trim: true
    },

    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: [true, 'Password is required'],
        select: false,
        minlength: 8
    },

    role: {
        type: String,
        enum: ['student', 'restaurant'],
        default: 'student'
    },
    verified:{
        type:Boolean,
        default:false,
    },
    verificationCode:{
        type:String,
        select:false,
    },
    verificationCodeValidation:{
        type:String,
        select:false,
    },
    forgotPasswordCode:{
        type:String,
        select:false,
    },
    forgotPasswordCodeValidation:{
        type:String,
        select:false,
    },
},{
    timestamps:true
});

module.exports =mongoose.model('User',userSchema);``