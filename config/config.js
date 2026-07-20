

require('dotenv').config();

const dev ={
    app:{
        PORT: process.env.PORT || 3000
    },

    db: {
        DB_URL: process.env.DB_URL || "mongodb://127.0.0.1:27017/todos"
    }
}


module.exports = dev;