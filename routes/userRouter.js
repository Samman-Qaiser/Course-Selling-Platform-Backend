import express from 'express'
import { createCheckoutSession, EditProfile, forgotPassword, Login, Logout, Register, SendOtp, studentCourses, UserInfo, VerifyOtp } from '../controllers/userController.js'
import { authUser } from '../middleware/userAuth.js'
import uploadImg from '../middleware/multer.js'

const userRouter=express.Router()
userRouter.post('/login',Login)
userRouter.post('/register',Register)
userRouter.post('/logout',Logout)
userRouter.get('/userinfo',authUser,UserInfo)
//always put uploadimg function before this auth to get token otherwise alot of errors 
//use this field image in postman and as well frontend
userRouter.patch('/editprofile',uploadImg.single('image'),authUser,EditProfile)
userRouter.post('/create-checkout-session', createCheckoutSession)
userRouter.get('/studentcourse',authUser,studentCourses)
userRouter.post('/sendotp',SendOtp)
userRouter.post('/verifyotp',VerifyOtp)
userRouter.post('/forgotpassword',forgotPassword)
export default userRouter