import app from "./app.js"
import connnectDB from "./config/database.js"

const PORT = process.env.PORT || 4000
const startServer = async () => {
    await connnectDB()

    app.listen(PORT , ()=> {
        console.log(`Server Running in port ${PORT}`)
    })

}

startServer()