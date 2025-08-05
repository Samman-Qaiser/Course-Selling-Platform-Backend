import mongoose from 'mongoose'
const LectureSchema = mongoose.Schema({
    lectureTitle: {
        type: String,
        required: true
    },
    description:{
 type: String,
    },
    videoUrl: {
        type: String
    },
    isPreviewFree: {
        type: Boolean
    }, publicId: {
        type: String
    }
}, { timestamps: true })
export const Lecture=mongoose.model('Lecture',LectureSchema)