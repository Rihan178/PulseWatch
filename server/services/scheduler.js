import cron from 'node-cron';
import Monitor from '../models/Monitor.js';
import { checkMonitor } from './monitorService.js';

// Runs every minute and honors each monitor's own intervalMinutes setting.
export function startScheduler() {
  cron.schedule('* * * * *', async () => {
    try {
      const monitors = await Monitor.find();
      const now = Date.now();
      for (const monitor of monitors) {
        const intervalMs = Math.max(1, Number(monitor.intervalMinutes) || 5) * 60 * 1000;
        const due = !monitor.lastCheckedAt || now - new Date(monitor.lastCheckedAt).getTime() >= intervalMs;
        if (!due) continue;
        try { await checkMonitor(monitor); }
        catch (error) { console.error(`Monitor check failed for ${monitor._id}:`, error.message); }
      }
    } catch (error) {
      console.error('Monitoring scheduler failed:', error.message);
    }
  });
  console.log('Monitor scheduler active: checks each endpoint according to its configured interval');
}
