// const mongoose = require("mongoose");


// mongoose.connect('mongodb://localhost:27017/night-hackathon')
//     .then(() => console.log("Connected to MongoDB"))
//     .catch((err) => console.log("Error connecting to MongoDB:", err))

// const userSchema = new mongoose.Schema({
//     name: { type: String, required: true },
//     email: { type: String, required: true },
//     password: { type: String, required: true },
//     Image: { type: String, required: false },
//     branch:{type:String,required:true},
//     year:{type:Number,required:true},
//     Bio:String,
//     connections: [String]
// })


// const connection = new mongoose.Schema({
//     users:[String],
//     messages:[{
//         user:String,
//         message:String,
//         time:Date
//     }]
// })

// const User=mongoose.model('User',userSchema)
// const Connection=mongoose.model('Connection',connection)

// const exports = {
//     users: {
//         create: async (data) => {
//             const user = new User(data)
//             data.connections = []
//             return await user.save()
//         },
//         find: async (query) => {
//             return await User.find(query)
//         },
//         id: async id => {
//             return await User.findById(id)
//         },
//         update_img: async (id, img) => {
//             return await User.findByIdAndUpdate(id, { Image: img })
//         },
//         update_bio: async (id, bio) => {
//             return await User.findByIdAndUpdate(id, { Bio: bio })
//         },
//         update: async (id, data) => {
//             return await User.findByIdAndUpdate(id, data)
//         },
//         update_connections: async (id, course, a_or_d) => {
//             const data = await User.findById(id)
//             if (a_or_d == 'add') {
//                 data.connections.addToSet(course)
//             }
//             else if (a_or_d == 'delete') {
//                 data.connections.pull(course)
//             }
//             data.save()
//         },
//         delete: async (query) => {
//             return await User.deleteOne(query)
//         },
//     },
//     connections:{
//         create: async (data) => {
//             const connection = new Connection(data)
//             return await connection.save()
//         },
//         find: async (query) => {
//             return await Connection.find(query)
//         },
//         id: async id => {
//             return await Connection.findById(id)
//         },
//         delete: async (query) => {
//             return await Connection.deleteOne(query)
//         },
//         message_update: async (id, message) => {
//             const data = await Connection.findById(id)
//             data.messages.push({message:message.message,user:message.user,time:Date.now()})
//             data.save()
//         }
//     }
// }
// export default exports