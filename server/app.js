import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';

import rateLimit from 'express-rate-limit';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import dns from "dns";
dns.setServers(['8.8.8.8']);
import monitorRoutes from './routes/monitorRoutes.js';import {notFound,errorHandler} from './middleware/errorHandler.js';import {startScheduler} from './services/scheduler.js';
const app=express();
const __filename=fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendPath = path.resolve(__dirname,'../client/dist');
app.use(cors({origin:process.env.CLIENT_URL||'http://localhost:5173'}));
app.use(express.json({limit:'20kb'}));
app.use('/api',rateLimit({windowMs:15*60*1000,max:300}));
app.get('/api/health',(req,res)=>res.json({status:'ok'}));
app.use('/api/auth',authRoutes);
app.use('/api/monitors',monitorRoutes);
app.use(express.static(frontendPath));
app.get('*',(req,res,next)=>{
    if(req.path.startsWith('/api')){
        return next();
    }
    res.sendFile(path.join(frontendPath,'index.html'));
});
app.use(notFound);
app.use(errorHandler);
const port=process.env.PORT||5000;
app.listen(port,'0.0.0.0',async()=>{console.log(`API server listening on ${port}`)
try{
    await connectDB();
    startScheduler();
}catch(err){console.error('menogoDB connection falid:',err.message);
    }
});
