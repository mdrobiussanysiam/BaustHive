
require('dotenv').config();
const app = require('./app');
const config = require('./config/config');
const dbConnection = require('./config/db');


app.listen(config.app.PORT, ()=>{
    dbConnection;
    console.log(`server running at http://localhost:${config.app.PORT}`);
})

