const mongoose = require('mongoose')

async function mongoConnect(url){
return  mongoose.connect(url, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})}
module.exports = {mongoConnect}