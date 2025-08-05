
import cloudinary from 'cloudinary'
import {Course} from "../models/courseModel.js";
import getDataUri from "../utils/datauri.js";
import { Lecture } from "../models/lectureModel.js";
import streamifier from 'streamifier';
import { UserModel } from '../models/userModel.js';
import Stripe from 'stripe'
import dotenv from 'dotenv'
dotenv.config()
export const createCourse = async (req, res) => {
  try {
    const { title, category, subtitle, courseLevel, coursePrice, isPublished, description, userid } = req.body;
    const file = req.file;
    let imageUrl = '';

    if (file) {
      const fileuri = getDataUri(file);
      const cloudResponse = await cloudinary.uploader.upload(fileuri);
      imageUrl = cloudResponse.secure_url;
    }

    const course = await Course.create({
      title:title,
      category:category,
      subtitle:subtitle,
      courseLevel:courseLevel,
      coursePrice:coursePrice,
      isPublished:isPublished,
      description:description,
      courseThumnail: imageUrl,
      creator: userid,
    });
 return res.status(200).json({ success: true, message: 'Course created successfully',course });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || 'Something went wrong',
    });
  }
};
export const editCourse = async (req, res) => {
  try {
    const {
      _id,
      title,
      category,
      subtitle,
      courseLevel,
      coursePrice,
      isPublished,
      description,
    } = req.body;

    const file = req.file;
    let imageUrl;

    // If new image is provided, upload to Cloudinary
    if (file) {
      const fileuri = getDataUri(file);
      const cloudResponse = await cloudinary.uploader.upload(fileuri);
      imageUrl = cloudResponse.secure_url;
    }

    // Build the update object
    const updateData = {
      title,
      category,
      subtitle,
      courseLevel,
      coursePrice,
      isPublished,
      description,
    };

    if (imageUrl) {
      updateData.courseThumnail = imageUrl;
    }

    // Update the course by ID
    const updatedCourse = await Course.findByIdAndUpdate(_id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedCourse) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    return res.status(200).json({ success: true, message: 'Course updated successfully', course: updatedCourse });

  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || 'Something went wrong',
    });
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const { _id,} = req.body;

    // Delete the course by ID
   await Course.findByIdAndDelete(_id)
    return res.status(200).json({ success: true, message: 'Course Deleted successfully' });

  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || 'Something went wrong',
    });
  }
};
export const getPublishCourse=async (req,res) => {
    try{
   

     const course=await Course.find({ isPublished:true}).populate('creator')
     if(!course)
     {    

        return  res.json({success:false,message:'No Published Course Yet'})
     }
       return res.status(200).json({success:true,course})
    }
    catch(error){
     res.status(400).json({success:false,message:error})
    }
   
}
export const getCreatorCourse=async (req,res) => {
    try{
   
        const userId = req.body.userid;
     const course=await Course.find({creator:userId})
     if(!course)
     {    

       return   res.json({success:false,message:'No Course Yet'})
     }
      return  res.status(200).json({success:true,course})
    }
    catch(error){
    return res.status(400).json({success:false,message:error})
    }
   
}

export const createLectures = async (req, res) => {
  try {
    const { lectureTitle, isPreviewFree, description } = req.body;
    const { courseid } = req.params;
    const file = req.file;

    if (!lectureTitle) {
      return res.status(400).json({ success: false, message: 'Lecture title is required' });
    }

    if (!file) {
      return res.status(400).json({ success: false, message: 'Video file is required' });
    }

    // ✅ Upload video to Cloudinary using upload_stream
    const uploadFromBuffer = () => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.v2.uploader.upload_stream(
          {
            resource_type: 'video',
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );
        streamifier.createReadStream(file.buffer).pipe(stream);
      });
    };

    const cloudResponse = await uploadFromBuffer();
    const videoUrl = cloudResponse.secure_url;
    const publicId = cloudResponse.public_id;

    const lecture = await Lecture.create({
      lectureTitle: lectureTitle.trim(),
      description,
      isPreviewFree,
      publicId,
      videoUrl,
    });

    const course = await Course.findById(courseid);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course does not exist' });
    }

    course.Lectures.push(lecture._id);
    await course.save();

    return res.status(200).json({ success: true, message: 'Lecture created successfully' });
  } catch (error) {
    console.error('Create Lecture Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Internal Server Error',
    });
  }
};

export const getCourseLectures=async (req,res) => {
    try{
   
        const {courseid} = req.params
     const course=await Course.findById(courseid).populate('Lectures')
     if(!course)
     {   
       return   res.json({success:false,message:'No Course Yet'})
     }
      return  res.status(200).json({success:true,lectures:course.Lectures})
    }
    catch(error){
    return res.status(400).json({success:false,message:error})
    }
   
}
export const deleteLecture=async (req,res)=>{
 try {
    const { _id} = req.body;
  // Delete the course by ID
   await Lecture.findByIdAndDelete(_id)
   await Course.updateOne(
    {Lectures:_id},{$pull:{Lectures:_id}}
   )
   return res.status(200).json({ success: true, message: 'Lecture Deleted successfully' });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || 'Something went wrong',
    });
  }
}

export const editLectures = async (req, res) => {
  try {
    const { lectureTitle, isPreviewFree, description } = req.body;
    const { lectureid } = req.params;
    const file = req.file;

    let videoUrl, publicId;

    // ✅ If a new video is uploaded, upload it to Cloudinary
    if (file) {
      const uploadFromBuffer = () => {
        return new Promise((resolve, reject) => {
          const stream = cloudinary.v2.uploader.upload_stream(
            { resource_type: 'video' },
            (error, result) => {
              if (error) return reject(error);
              resolve(result);
            }
          );
          streamifier.createReadStream(file.buffer).pipe(stream);
        });
      };

      const cloudResponse = await uploadFromBuffer();
      videoUrl = cloudResponse.secure_url;
      publicId = cloudResponse.public_id;
    }

    // ✅ Prepare data for update
    const updateData = {
      lectureTitle,
      description,
      isPreviewFree,
    };

    // ✅ Add video info if uploaded
    if (videoUrl && publicId) {
      updateData.videoUrl = videoUrl;
      updateData.publicId = publicId;
    }

    const lecture = await Lecture.findByIdAndUpdate(lectureid, updateData, {
      new: true,
      runValidators: true,
    });

    if (!lecture) {
      return res.status(404).json({ success: false, message: "Lecture doesn't exist" });
    }

    return res.status(200).json({ success: true, message: 'Lecture updated successfully' });
  } catch (error) {
    console.error('Edit Lecture Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Internal Server Error',
    });
  }
};
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createCheckoutSession = async (req, res) => {
  try {
    const { courseid, userid } = req.body;
    const course = await Course.findById(courseid);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: course.title },
          unit_amount: course.coursePrice, // price in cents
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: `http://localhost:5173/payment-success?session_id={CHECKOUT_SESSION_ID}&userid=${userid}&courseid=${courseid}`,
      cancel_url: `http://localhost:5173/courseDetail/${courseid}`,
    });

    res.status(200).json({ url: session.url });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
export const enrollCourse = async (req, res) => {
 try {
    const { session_id, courseid } = req.body;
    const userid=req.body.userid
    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (session.payment_status !== 'paid') {
      return res.json({ success: false, message: 'Payment not completed' });
    }

    const user = await UserModel.findById(userid);
    const course = await Course.findById(courseid);

    if (!user || !course) {
      return res.json({ success: false, message: 'User or course not found' });
    }

    if (!course.enrolledStudents.includes(userid)) {
      course.enrolledStudents.push(userid);
      user.enrolledCourses.push(courseid);
      await course.save();
      await user.save();
    }

    return res.status(200).json({ success: true, message: 'Enrollment successful' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
