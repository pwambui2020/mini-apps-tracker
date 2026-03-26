import { 
  checkServiceStatus, 
  calculateUptime, 
  calculateAverageResponseTime,
  STATUS 
} from '../utils/index';

class ServiceAPI {
  constructor() {
    this.storageKey = 'service_checks';
  }

  async _getChecks() {
    try {
      const result = await my.getStorage({
        key: this.storageKey
      });
      return result.data || {};
    } catch (error) {
      return {};
    }
  }

  async _saveChecks(checks) {
    try {
      await my.setStorage({
        key: this.storageKey,
        data: checks
      });
    } catch (error) {
      console.error('Failed to save checks:', error);
    }
  }

  async checkAllServices(services) {
    try {
      const checks = await this._getChecks();
      const results = await Promise.all(
        services.map(async (service) => {
          const checkResult = await checkServiceStatus(
            service.url, 
            service.expectedStatus
          );

          // Store check result
          if (!checks[service.id]) {
            checks[service.id] = [];
          }
          checks[service.id].push(checkResult);

          // Keep only last 1000 checks
          if (checks[service.id].length > 1000) {
            checks[service.id] = checks[service.id].slice(-1000);
          }

          return {
            ...service,
            ...checkResult,
            uptime: calculateUptime(checks[service.id], 'week'),
            avgResponseTime: calculateAverageResponseTime(checks[service.id])
          };
        })
      );

      await this._saveChecks(checks);
      return results;

    } catch (error) {
      my.showToast({
        type: 'fail',
        content: 'Failed to check services',
        duration: 2000
      });
      return services.map(service => ({
        ...service,
        status: STATUS.PENDING,
        error: 'Check failed'
      }));
    }
  }

  async getServiceHistory(serviceId, timeRange = 'week') {
    try {
      const checks = await this._getChecks();
      return {
        checks: checks[serviceId] || [],
        uptime: calculateUptime(checks[serviceId], timeRange),
        avgResponseTime: calculateAverageResponseTime(checks[serviceId])
      };
    } catch (error) {
      console.error('Failed to get service history:', error);
      return {
        checks: [],
        uptime: 0,
        avgResponseTime: 0
      };
    }
  }

  async saveService(service) {
    try {
      const app = getApp();
      const services = app.globalData.services;
      const newService = {
        ...service,
        id: Date.now(),
        createdAt: new Date().toISOString(),
        status: STATUS.PENDING
      };
      
      services.push(newService);
      await my.setStorage({
        key: 'services',
        data: services
      });
      
      // Perform initial check
      const [checkedService] = await this.checkAllServices([newService]);
      app.globalData.services = services.map(s => 
        s.id === checkedService.id ? checkedService : s
      );
      
      return true;
    } catch (error) {
      my.showToast({
        type: 'fail',
        content: 'Failed to save service',
        duration: 2000
      });
      return false;
    }
  }
}

export const serviceAPI = new ServiceAPI();