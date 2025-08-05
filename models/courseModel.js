import mongoose from 'mongoose'
const courseSchema = mongoose.Schema({
    title: {
        type: String,
     required: true
    },
    subtitle: {
        type: String,
    },
      description: {
        type: String,
    },
    category: {
        type: String,
    required: true
    },
    coursePrice: {
        type: Number
    },
    courseThumnail: {
        type: String,
    },
    courseLevel: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced']
    },
    enrolledStudents: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel"
        }
    ],
    Lectures: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Lecture"
        }
    ],
    creator: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel"
        }
    ],
    isPublished: {
        type: Boolean,
        default: false
    }
}, { timestamps: true })
export const Course = mongoose.model('Course', courseSchema)
