import { serviceAPI } from './api';

class ServiceWorker {
  constructor() {
    this.checkInterval = null;
    this.isRunning = false;
  }

  async start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    await this.checkServices();
    
    // Set up periodic checks based on Alipay Mini Program limitations
    this.checkInterval = setInterval(async () => {
      await this.checkServices();
    }, 60000); // Check every minute
  }

  stop() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    this.isRunning = false;
  }

  async checkServices() {
    try {
      const app = getApp();
      const services = app.globalData.services;
      
      if (!services || services.length === 0) return;

      const updatedServices = await serviceAPI.checkAllServices(services);
      app.globalData.services = updatedServices;

      // Update storage
      await my.setStorage({
        key: 'services',
        data: updatedServices
      });

      // Notify any active pages
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      
      if (currentPage && currentPage.onServicesUpdate) {
        currentPage.onServicesUpdate(updatedServices);
      }

    } catch (error) {
      console.error('Service check failed:', error);
    }
  }
}

export const serviceWorker = new ServiceWorker();