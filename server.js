import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import cookieParser from 'cookie-parser'
import http from 'http' // ✅ Add this
import cloudinaryConnect from './confiig/cloudinry.js'
import userRouter from './routes/userRouter.js'
import courseRouter from './routes/courseRoutes.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000
const URL = process.env.MONGODB_URL

// Middlewares
app.use(express.json())
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}))
app.use(cookieParser())

// Routes
app.get('/', (req, res) => {
  res.send('API working')
})
app.use('/api/user', userRouter)
app.use('/api/course', courseRouter)

// DB and Server
cloudinaryConnect()
mongoose.connect(URL)
  .then(() => {
    console.log('Database connected successfully')

    // ✅ Use native http server to customize timeout
    const server = http.createServer(app)

    server.timeout = 10 * 60 * 1000; // ✅ 10 minutes timeout (adjust as needed)

    server.listen(PORT, () => {
      console.log(`Server started on port ${PORT}`)
    })
  })
  .catch((error) => {
    console.log(`DB connection ERROR: ${error}`)
  })
