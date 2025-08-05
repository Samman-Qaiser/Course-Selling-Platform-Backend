import { UserModel } from "../models/userModel.js"
import validator from 'validator'
import jwt from 'jsonwebtoken'
import transporter from "../confiig/nodemailer.js";
import bcrypt from 'bcryptjs';
import getDataUri from "../utils/datauri.js";
import cloudinary from 'cloudinary'
import Stripe from 'stripe'
import dotenv from 'dotenv'
dotenv.config()

export const Register = async (req, res) => {
  try {
    const { name, email, password,role} = req.body;

    // Check if user already exists
    const user = await UserModel.findOne({ email });
    if (user) {
      return res.json({ success: false, message: "User with this email already exists" });
    }

    // Validate email
    if (!validator.isEmail(email)) {
      return res.json({ success: false, message: "Please enter a valid email" });
    }

    // Validate password
    if (password.length < 8) {
      return res.json({ success: false, message: "Password must be at least 8 characters long" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const NewUser = await UserModel.create({
      name,
      email,
      password: hashedPassword,
      role
    });

    // Generate JWT token
    const token = jwt.sign(
      { id: NewUser._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Set token in cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000, // in milliseconds
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
    });
   await transporter.sendMail({
            from: process.env.SENDER_EMAIL, 
            to: email,
            subject:`Welcome User ${name}`,
           text:`Welcome to ELearnin .Your have been logged in successfully. Exicited to have you on board with email id ${email}`,
        });
    return res.json({ success: true, message: "User registered successfully" });

  } catch (error) {
    console.error("Register Error:", error);
    return res.status(500).json({ success: false, message: "Internal Server Error", error });
  }
};

export const Login=async(req,res)=>{
    try{
    const {email,password}=req.body
    const user=await UserModel.findOne({email})
    if(!user){
      return res.json({success:false,message:"User with this email dont exist"})
    }
    const isMatch=await bcrypt.compare(password,user.password)
    if(!isMatch){
   return res.json({success:false,message:"Invalid Password"})
    }
      const token=jwt.sign({id:user.id},process.env.JWT_SECRET,{expiresIn:'7d'})
     res.cookie('token',token,{
         httpOnly:true,
        secure:process.env.NODE_ENV==='production',
        maxAge:7*24*60*60*10000,
        sameSite:process.env.NODE_ENV==='production'?'none':'strict' 
     })
      await transporter.sendMail({
            from: process.env.SENDER_EMAIL, 
            to: email,
            subject:`Welcome User ${user.name}`,
           text:`Welcome to admin pannel .Your have been logged in successfully. Exicited to have you on board with email id ${email}`,
        });
   return  res.status(200).json({success:true,message:'Logged In Successfully'})
    }
    catch(error){
          res.status(400).json({message:error})
    }
}
export const Logout = async (req, res) => {
  try {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
    });

    res.status(200).json({ success: true, message: "User logged out" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
export const UserInfo=async (req,res)=>{
    try {
    const {userid}=req.body
    const user=await UserModel.findById(userid)
    if(!user){
         res.status(200).json({ success: false, message:"user dont exist" });
    }
    const userData=user
    res.status(200).json({ success: true, userData });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
}
export const EditProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const userId = req.body.userid; // Added by authUser middleware
    const file=req.file
    const user = await UserModel.findById(userId);
    if (!user) {
      return res.json({ success: false, message: "User does not exist" });
    }

    let imageUrl = user.imageUrl;

    if (file) {
      const fileUri = getDataUri(file);
      const cloudResponse = await cloudinary.uploader.upload(fileUri);
      imageUrl = cloudResponse.secure_url;
    }

    user.name = name || user.name;
    user.email = email || user.email;
    user.imageUrl = imageUrl;

    await user.save();

    res.status(200).json({ success: true, message: "User Profile Updated Successfully" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

export const createCheckoutSession = async (req, res) => {
  const { userId, courseId, courseTitle, coursePrice } = req.body

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: courseTitle,
            },
            unit_amount: coursePrice * 100, // amount in cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `http://localhost:5173/learn/${courseId}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `http://localhost:5173/courseDetail/${courseId}`,
      metadata: {
        userId,
        courseId,
      },
    })

    res.status(200).json({ success: true, sessionUrl: session.url })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}
export const studentCourses = async (req, res) => {
  try {
    const userId = req.body.userid;

    if (!userId) {
      return res.status(400).json({ success: false, message: "User ID is required" });
    }

    const user = await UserModel.findById(userId).populate('enrolledCourses');

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.status(200).json({ success: true, courses: user.enrolledCourses });

  } catch (error) {
    console.error("studentCourses error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const SendOtp=async(req,res)=>{
  try{
  const {email}=req.body
  const user=await UserModel.findOne({email})
  if(!user){
    return res.json({success:false,message:"User does not exist"})
  }
  const otp = String(Math.floor(100000 + Math.random() * 900000)); 
  user.verifyOtp=otp
  user.verifyOtpExpireAt=new Date(Date.now() + 60 * 1000);
  await user.save()
    await transporter.sendMail({
            from: process.env.SENDER_EMAIL, 
            to: email,
            subject:`Welcome User ${user.name}`,
           text:`OTP ${otp}`,
        });
  return res.json({success:true,message:"OTP sent to your Email"})
  }
  catch(error){
    console.log(error)
    return res.status(400).json({success:false,message:error})
  }
}
export const VerifyOtp = async (req, res) => {
  try {
    const { otp, email } = req.body;
    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    console.log("Found user:", user);

    if (user.verifyOtp === '' || user.verifyOtp !== otp) {
      return res.json({ success: false, message: "Invalid OTP" });
    }

    if (user.verifyOtpExpireAt < Date.now()) {
      return res.json({ success: false, message: "OTP expired" });
    }

    user.isAccountVerified = true;
    user.verifyOtp = '';
    user.verifyOtpExpireAt = 0;
    await user.save();

    return res.json({ success: true, message: "Email Verified" });
  } catch (error) {
 
    return res.status(400).json({
      success: false,
      message: error.message || "Server Error",
 
    });
  }
};

export const forgotPassword=async(req,res)=>{
  try{
    const {password,email}=req.body
    const user=await UserModel.findOne({email})    
   const newPass=await bcrypt.hash(password,10)

   user.password=newPass
   await user.save()
   await transporter.sendMail({
            from: process.env.SENDER_EMAIL, 
            to: email,
            subject:'Password Updated',
            text: "Your Password updated ssuccessfully",
        });
  return res.json({success:true,message:"Password updated successfully"})
  }
  catch(error){
    console.log(error)
    return res.status(500).json({success:false,message:error})
  }
}

