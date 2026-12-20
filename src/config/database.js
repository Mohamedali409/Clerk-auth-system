import mongoose, { mongo } from "mongoose"

const connnectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI)
        console.log("MongoDB connection successfully")
    } catch (error) {
        console.log("MongoDB connection failed : " , error.message)
    }
}

export default connnectDB