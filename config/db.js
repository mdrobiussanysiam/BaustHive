


const mongoose = require('mongoose');
const config = require('./config');

const dbConnection = mongoose.connect(config.db.DB_URL).then(()=>{
    console.log('mongodb is connected');
}).catch((err)=>{
    console.log(err);
})


module.exports = dbConnection;