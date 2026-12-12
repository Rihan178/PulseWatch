import mongoose from 'mongoose';
const monitorSchema=new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},name:{type:String,required:true,trim:true,maxLength:80},url:{type:String,required:true},intervalMinutes:{type:Number,default:5,min:1,max:60},status:{type:String,enum:['UP','DOWN','PENDING'],default:'PENDING'},lastCheckedAt:Date,lastStatusCode:Number,lastResponseTime:Number,uptimePercent:{type:Number,default:100}}, {timestamps:true});
export default mongoose.model('Monitor',monitorSchema);
