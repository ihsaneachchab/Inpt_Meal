const { signupSchema, acceptCodeSchema,signinSchema,changePaswordSchema, acceptFPcodeSchema } = require("../middlewares/Validator");
const { doHash, doHashValidation, hmacProcess } = require("../utils/hashing");
const User = require("../models/usersModels");
const jwt = require("jsonwebtoken");
const { date } = require("joi");
const transport = require("../middlewares/sendMail");


exports.signup = async (req,res)=>{
    const {fullName,matricule,email,password} = req.body;
    try{
        const {error, value}= signupSchema.validate({fullName,matricule,email,password});
        if(error){
            return res.status(401).json({success: false, error: error.details[0].message});
        }
        const existingUser= await User.findOne({email});
        if(existingUser){
            return res
                .status(401)
                .json({success:false, error:'Email already in use !'});
        }
        const hashedPassword = await doHash(password,12);
        const newUser = new User({
            fullName,
            matricule,
            email,
            password:hashedPassword,
        });
        const result = await newUser.save();
        result.password=undefined;
        res.status(201).json({
            success:true,
            message:'User registered successfully !',
            result,
        });
    }catch(err){
        console.log(err);
    }   
};

exports.signin = async (req,res)=>{
    const {matricule,password} = req.body;
    try{
        const {error, value}= signinSchema.validate({matricule,password});
        if(error){
            return res.status(401).json({success: false, error: error.details[0].message});
        }
        const existingUser = await User.findOne({matricule}).select('+password');
        if(!existingUser){
            return res
                .status(401)
                .json({success:false, error:'Use does not exist !'});
        }
        const result  = await doHashValidation(password, existingUser.password);
        if(!result){
            return res
                .status(401)
                .json({success:false, error:'Invalid credentials !'});
        }
        const token = jwt.sign(
            {userId: existingUser._id,
             email: existingUser.email,
            verified: existingUser.verified,},
            process.env.JWT_SECRET,
            {expiresIn:'8h'}
        );
        res.cookie('Authorization', 'Bearer ' + token, {
            expires: new Date(Date.now() + 8 * 3600000), 
            httpOnly: process.env.NODE_ENV === 'production', 
            secure: process.env.NODE_ENV === 'production'
        });

        res.status(200).json({
            success: true,
            message: 'User signed in successfully!',
            token
        });
    }catch(err){
        console.log(err);

    }
};


exports.signout = async (req,res)=>{
    try{
        res.clearCookie('Authorization');       
        res.status(200).json({
            success:true,
            message:'Signed out successfully !',
        });
    }catch(err){
        console.log(err);
    }       
};


exports.sendVerificationCode = async (req,res)=>{
    const {email} = req.body;
    try{
        const existingUser= await User.findOne({email});
        if(!existingUser){
            return res
                .status(404)
                .json({success:false, error:'User does not exist !'});
        }
        if (existingUser.verified){
            return res
                .status(400)
                .json({success:false, error:'User is already verified !'});     
        }
        const codeValue = Math.floor(Math.random() * 1000000).toString();
        let  info = await transport.sendMail({
            from: `"Auth App" <${process.env.NODE_CODE_SENDING_EMAIL_ADDRESS}>`,
            to: existingUser.email,
            subject: 'Verification code for your account',
            html: `<p>Your verification code is <strong>${codeValue}</strong></p>`
        })
        
        if (info.accepted[0]=== existingUser.email){
            const hashedCode = hmacProcess(codeValue, process.env.HMAC_VERIFICATION_CODE_SECRET)
            existingUser.verificationCode = hashedCode;
            existingUser.verificationCodeValidation = Date.now();
            await existingUser.save();
            return res.status(200).json({
                success:true,
                message:'Verification code sent to your email address !',
            });
        }
         res.status(400).json({
            success:false,
            error:'Error sending verification code !',
        });

    }catch(err){
        console.log(err);

    }
    };

exports.VerifyVerificationCode = async (req,res)=>{
    const {email, providedCode} = req.body;
    try{
        const {error, value}= acceptCodeSchema.validate({email, providedCode});
        if(error){
            return res.status(401).json({success: false, error: error.details[0].message});
        }
        const codeValue = providedCode.toString();
        const existingUser= await User.findOne({email}).select('+verificationCode +verificationCodeValidation');
        if(!existingUser){
            return res
                .status(404)
                .json({success:false, error:'User does not exist !'});
        }
        if(existingUser.verified){
            return res
                .status(400)
                .json({success:false, error:'User is already verified !'});     
        }
        if(!existingUser.verificationCode || !existingUser.verificationCodeValidation){
            return res
                .status(400)
                .json({success:false, error:'No verification code found !'});     
        }
        if(Date.now() - existingUser.verificationCodeValidation > 5 * 60 * 1000){
            return res
                .status(400)
                .json({success:false, error:'Verification code has been expired !'});     
        }

        const hashedCodeValue = hmacProcess(codeValue, process.env.HMAC_VERIFICATION_CODE_SECRET);
        if(hashedCodeValue !== existingUser.verificationCode){
            return res
                .status(400)
                .json({success:false, error:'Invalid verification code !'});     
        }
        
        existingUser.verified = true;
        existingUser.verificationCode = undefined;
        existingUser.verificationCodeValidation = undefined;
        await existingUser.save();
        return res.status(200).json({
            success:true,
            message:'User account verified successfully !',
        });
        


    }catch(err){
        console.log(err);
    }  
};

exports.changePassword = async (req, res)=>{
    const {userId, verified} = req.user;
    const {oldPassword, newPassword} = req.body;
    try{
        const {error, value}= changePaswordSchema.validate({oldPassword, newPassword});
        if(error){
            return res
                .status(401)
                .json({success: false, error: error.details[0].message});
        }
        if(!verified){
            return res
                .status(403)
                .json({success:false, error:'You are not verified user !'});     
        }
        const existingUser = await User.findOne({ _id: userId }).select('+password');
        if(!existingUser){
            return res
                .status(404)
                .json({success:false, error:'User does not exist !'});
        }
        const result =await doHashValidation(oldPassword, existingUser.password);
        if(!result){
            return res
                .status(401)
                .json({success:false, error:'Old password is incorrect !'});
        }
        const hashedNewPassword = await doHash(newPassword, 12);
        existingUser.password = hashedNewPassword;
        await existingUser.save();
        res
            .status(200)
            .json({
                success:true,
                message:'Password changed successfully !',
            });

    }catch(err){
        console.log(err);
    }
};

exports.sendforgotPasswordCode = async (req,res)=>{
    const {email} = req.body;
    try{
        const existingUser= await User.findOne({email});
        if(!existingUser){
            return res
                .status(404)
                .json({success:false, error:'User does not exist !'});
        }

        const codeValue = Math.floor(Math.random() * 1000000).toString();
        let  info = await transport.sendMail({
            from: `"Auth App" <${process.env.NODE_CODE_SENDING_EMAIL_ADDRESS}>`,
            to: existingUser.email,
            subject: 'Forgot password code for your account',
            html: `<p>Your forgot password code is <strong>${codeValue}</strong></p>`
        })
        
        if (info.accepted[0]=== existingUser.email){
            const hashedCode = hmacProcess(codeValue, process.env.HMAC_VERIFICATION_CODE_SECRET)
            existingUser.forgotPasswordCode = hashedCode;
            existingUser.forgotPasswordCodeValidation = Date.now();
            await existingUser.save();
            return res.status(200).json({
                success:true,
                message:'Forgot password code sent to your email address !',
            });
        }
         res.status(400).json({
            success:false,
            error:'Error sending forgot password code !',
        });

    }catch(err){
        console.log(err);

    }
    };

exports.VerifyforgotPasswordCode = async (req,res)=>{
    const {email, providedCode, newPassword} = req.body;
    try{
        const {error, value}= acceptFPcodeSchema.validate({email, providedCode, newPassword});
        if(error){
            return res.status(401).json({success: false, error: error.details[0].message});
        }
        
        const codeValue = providedCode.toString();
        const existingUser= await User.findOne({email}).select('+forgotPasswordCode +forgotPasswordCodeValidation');
        
        if(!existingUser){
            return res
                .status(404)
                .json({success:false, error:'User does not exist !'});
        }

        if(!existingUser.forgotPasswordCode || !existingUser.forgotPasswordCodeValidation){
            return res
                .status(400)
                .json({success:false, error:'No verification code found !'});     
        }
        if(Date.now() - existingUser.forgotPasswordCodeValidation > 5 * 60 * 1000){
            return res
                .status(400)
                .json({success:false, error:'Verification code has been expired !'});     
        }

        const hashedCodeValue = hmacProcess(codeValue, process.env.HMAC_VERIFICATION_CODE_SECRET);
        if(hashedCodeValue !== existingUser.forgotPasswordCode){
            return res
                .status(400)
                .json({success:false, error:'Invalid verification code !'});     
        }

        const hashednewPassword = await doHash(newPassword,12);
        existingUser.password = hashednewPassword;
        existingUser.verified = true;
        existingUser.forgotPasswordCode = undefined;
        existingUser.forgotPasswordCodeValidation = undefined;
        await existingUser.save();
        return res.status(200).json({
            success:true,
            message:'Password updated successfully !',
        });
        


    }catch(err){
        console.log(err);
    }  
};
