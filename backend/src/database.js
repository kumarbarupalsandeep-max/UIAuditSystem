import mongoose from 'mongoose';
const auditSchema = new mongoose.Schema({
  id:{type:String,unique:true,index:true}, url:String, status:String, createdAt:String,
  durationMs:Number, score:Number, pages:Array, screenshots:Array, annotatedScreenshots:Array,
  issues:Array, counts:Object, summary:Object, error:String, ai:Object
},{minimize:false});
const Audit = mongoose.models.Audit || mongoose.model('Audit',auditSchema);
export async function connectDatabase(){
  if(!process.env.MONGODB_URI) return false;
  await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:5000});
  console.log('MongoDB connected'); return true;
}
export async function saveAudit(audit){if(mongoose.connection.readyState===1) { const {screenshots,annotatedScreenshots,...metadata}=audit; await Audit.findOneAndUpdate({id:audit.id},{...metadata,screenshots:[],annotatedScreenshots:[]},{upsert:true,new:true}); }}
export async function listAudits(){if(mongoose.connection.readyState===1)return Audit.find({},'-screenshots -annotatedScreenshots -issues').sort({createdAt:-1}).lean();return null;}
export async function findAudit(id){if(mongoose.connection.readyState===1)return Audit.findOne({id}).lean();return null;}
