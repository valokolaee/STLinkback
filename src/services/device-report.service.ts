import { models } from '../db/db';
import DeviceEarningPot from '../db/models/device-earning-pot.model';
import DevicePotAssignment from '../db/models/device-pot-assignment';
import MiningDevice, { IMiningDevice } from '../db/models/mining-device.model';
import earningCalculatorUtils from '../utils/earning-calculator.utils';
import serviceResponser from '../utils/serviceResponser.utils';
import onEarningRecordedService from './onEarningRecorded.service';

class DeviceReportService {
  async recordEarning(data: {
    imei: string;
    amount: number;
    currency: string;
    ipAddress?: string;
    timestamp?: Date;
    cpuUsage: number;
    memoryUsage: number;
    gpuUsage?: number | null;
    processingSpeed: number;
    fanSpeedRpm: number;
    temperature: number;
    powerConsumption: number;
    hashRate: number;
    networkLatency?: number | null;
    steCheck?: number;
  }) {
    const {
      imei,
      currency,
      ipAddress,
      timestamp = new Date(),
      cpuUsage,
      memoryUsage,
      gpuUsage,
      processingSpeed,
      fanSpeedRpm,
      temperature,
      powerConsumption,
      hashRate,
      networkLatency,
      steCheck = 0,
    } = data;

    try {

      const amount =100// earningCalculatorUtils.calculate(steCheck);
      console.log(`Amount Decision: IMEI=${imei}, steCheck=${steCheck}, final amount=${amount}`);






      const device = await MiningDevice.findOne({
        where: { imei, softDeleted: false },
        include: [
          {
            model: DeviceEarningPot,
            as: 'currentPot',
            include: [
              {
                model: DevicePotAssignment,
                as: 'potAssignment'
              }
            ]
          }
        ],
        raw: true,
        nest: true,
      });


      if (!device) {
        return serviceResponser({ ok: false, }, 'Device not found or inactive');
      }

      const pot = (device as IMiningDevice)?.currentPot


      if (!pot) {
        return serviceResponser({ ok: false, }, 'Associated pot not found');
      }

      let session = await models.MiningSession.findOne({
        where: { deviceId: device.id, status: 'running' },
      });



      if (!session) {
        session = await models.MiningSession.create({
          deviceId: device.id,
          status: 'running',
          sessionStart: new Date(),
        });
      }


      // Save earning
      await models.DeviceEarning.create({
        deviceId: device.id,
        userId: 1,
        miningSessionId: session.id,
        amount,
        currency,
        earningDate: timestamp,
        calculatedAt: new Date(),
        isSettled: false,
      });

      // Save metrics
      await models.DeviceMetric.create({
        deviceId: device.id,
        cpuUsage,
        memoryUsage,
        gpuUsage: gpuUsage ?? 0.00,
        processingSpeed,
        fanSpeedRpm,
        temperature,
        powerConsumption,
        hashRate,
        networkLatency: networkLatency ?? null,
        recordedAt: timestamp,
      });

      // Real-time pot update
      await onEarningRecordedService.updateWallet(pot as DeviceEarningPot, device, amount, session, ipAddress);

      return serviceResponser({ ok: true });
    } catch (error: any) {
      return serviceResponser({ ok: false }, error);
    }
  }
}

export default new DeviceReportService();