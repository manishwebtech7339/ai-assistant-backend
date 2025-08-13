import { server } from "./src/app.js"
import Dotenv from "dotenv"
Dotenv.config()
function runApplication() {
    console.log(process.env.OPENAI_API_KEY, 'process.env.OPENAI_API_KEY');
    // Start application
    server.listen(5000, () => {
        console.log("Start backend app");
    })
}

runApplication()