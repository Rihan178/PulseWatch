import mongoose from 'mongoose';
const checkSchema=new mongoose.Schema({monitor:{type:mongoose.Schema.Types.ObjectId,ref:'Monitor',required:true,index:true},status:{type:String,enum:['UP','DOWN'],required:true},statusCode:Number,responseTime:Number,errorMessage:String,checkedAt:{type:Date,default:Date.now}}, {timestamps:true});
export default mongoose.model('MonitorCheck',checkSchema);
