import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config({ path: '../.env' })

const mongoUri = process.env.MONGO_URI
if (!mongoUri) {
  console.error('MONGO_URI not set in .env')
  process.exit(2)
}

async function run() {
  try {
    await mongoose.connect(mongoUri)
    console.log('Connected to MongoDB')
    const { Schema, model } = mongoose
    const leaveRequestSchema = new Schema({},{ strict: false })
    const LeaveRequest = model('LeaveRequest', leaveRequestSchema)

    const count = await LeaveRequest.countDocuments()
    console.log('Documents in leaveRequests (count):', count)
    const docs = await LeaveRequest.find().sort({ createdAt: -1 }).limit(5).lean()
    console.log('Recent docs:')
    console.log(JSON.stringify(docs, null, 2))
    await mongoose.disconnect()
    process.exit(0)
  } catch (err) {
    console.error('Error querying MongoDB:', err.message || err)
    process.exit(1)
  }
}

run()
