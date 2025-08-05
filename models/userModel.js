import mongoose from 'mongoose'
const UserSchema=  mongoose.Schema({
    name:{type:String,required:true },
    email:{type:String,required:true,unique:true},
    password:{type:String,required:true},
    role:{type:String,enum:['student','instructor'],
        default:'student'
    },
    imageUrl:{type:String,
        default:""
    },
    enrolledCourses:[
        {
        type:mongoose.Schema.Types.ObjectId,
        ref:"Course"
        }
       
    ]
    ,verifyOtp:{
        type:String,
        default:''
    },
    verifyOtpExpireAt:{
         type:Number,
        default:0  
    },
    isAccountVerified:{
      type:Boolean,
       default:false
    },

     
},{timestamps:true})
export const UserModel=mongoose.model('UserModel',UserSchema)