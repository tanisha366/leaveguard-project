import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

const mongoUri = process.env.MONGO_URI

const { Schema, model } = mongoose

const leaveRequestSchema = new Schema({
  student: { type: String, required: true },
  subject: { type: String, required: true },
  reason: { type: String },
  status: { type: String, default: 'pending' },
  testScore: { type: Number, default: null },
  createdAt: { type: Date, default: Date.now }
})

const LeaveRequest = model('LeaveRequest', leaveRequestSchema)

mongoose.connect(mongoUri)
.then(() => {
  console.log('Connected to MongoDB Atlas')
})
.catch(err => {
  console.error('MongoDB connection failed:', err)
  process.exit(1)
})

function transformDoc(doc) {
  if (!doc) return doc
  const { _id, __v, ...rest } = doc
  return { id: String(_id), ...rest }
}

app.get('/leave-requests', async (req, res) => {
  try {
    const list = await LeaveRequest.find().sort({ createdAt: -1 }).lean()
    res.json(list.map(transformDoc))
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

app.post('/leave-requests', async (req, res) => {
  try {
    const doc = await LeaveRequest.create(req.body)
    res.status(201).json(transformDoc(doc.toObject()))
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

app.put('/leave-requests/:id', async (req, res) => {
  try {
    const updated = await LeaveRequest.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean()
    if (!updated) return res.status(404).json({ error: 'Not found' })
    res.json(transformDoc(updated))
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

const port = process.env.PORT || 4000
app.listen(port, () => console.log(`LeaveGuard backend running on http://localhost:${port}`))
