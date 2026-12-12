import axios from 'axios';
import Monitor from '../models/Monitor.js';
import MonitorCheck from '../models/MonitorCheck.js';

// Basic guard for a learning project; public deployments need stronger DNS/IP and egress controls.
export function validatePublicHttpUrl(value){
 let parsed; try{parsed=new URL(value)}catch{throw new Error('Enter a valid URL')}
 if(!['http:','https:'].includes(parsed.protocol))throw new Error('Only HTTP/HTTPS URLs are supported');
 const host=parsed.hostname.toLowerCase();
 if(['localhost','127.0.0.1','::1'].includes(host)||host.endsWith('.local')||host.startsWith('10.')||host.startsWith('192.168.')||host.startsWith('169.254.')||/^172\.(1[6-9]|2[0-9]|3[01])\./.test(host))throw new Error('Private/local URLs are not allowed');
 return parsed.toString();
}
export async function checkMonitor(monitor){
 const start=Date.now(); let status='DOWN',statusCode=null,errorMessage=null;
 try{const response=await axios.get(monitor.url,{timeout:10000,maxRedirects:0,validateStatus:()=>true});statusCode=response.status;status=response.status>=200&&response.status<400?'UP':'DOWN';}
 catch(error){errorMessage=error.code==='ECONNABORTED'?'Request timed out':error.message;}
 const responseTime=Date.now()-start;
 const check=await MonitorCheck.create({monitor:monitor._id,status,statusCode,responseTime,errorMessage});
 const recent=await MonitorCheck.find({monitor:monitor._id}).sort({checkedAt:-1}).limit(100).select('status');
 const uptimePercent=recent.length?Math.round(recent.filter(x=>x.status==='UP').length/recent.length*10000)/100:100;
 await Monitor.findByIdAndUpdate(monitor._id,{status,lastCheckedAt:new Date(),lastStatusCode:statusCode,lastResponseTime:responseTime,uptimePercent});
 return check;
}
