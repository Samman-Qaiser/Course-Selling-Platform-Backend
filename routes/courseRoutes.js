import express from 'express'
import { createCheckoutSession, createCourse, createLectures, deleteCourse, deleteLecture, editCourse, editLectures, enrollCourse, getCourseLectures, getCreatorCourse, getPublishCourse} from '../controllers/courseController.js'
import { authUser } from '../middleware/userAuth.js'
import uploadImg from '../middleware/multer.js'
const courseRouter=express.Router()
courseRouter.post('/create',uploadImg.single('courseThumnail'),authUser,createCourse)
courseRouter.post('/update',uploadImg.single('courseThumnail'),authUser,editCourse)
courseRouter.delete('/delete',deleteCourse)
courseRouter.get('/publishcourse',getPublishCourse)
courseRouter.get('/creatorcourse',authUser,getCreatorCourse)
courseRouter.post('/createlecture/:courseid',uploadImg.single('lectureVideo'),createLectures)
courseRouter.get('/getlectures/:courseid',getCourseLectures)
courseRouter.delete('/deletelecture',deleteLecture)
courseRouter.post('/editlecture/:lectureid',uploadImg.single('lectureVideo'),editLectures)
courseRouter.post('/create-checkout-session', authUser, createCheckoutSession);
courseRouter.post('/enrollcourse',authUser,enrollCourse)
export default courseRouter