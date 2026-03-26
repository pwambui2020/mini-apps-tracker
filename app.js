// import { appEnv } from 'hylid-bridge';
import { serviceWorker } from './services/worker';

App({
  onLaunch() {
    this.initializeApp();
  },

  onShow() {
    // Start service monitoring when app is shown
    serviceWorker.start();
  },

  onHide() {
    // Stop service monitoring when app is hidden
    serviceWorker.stop();
    this.saveAppState();
  },

  onError(error) {
    console.error('App Error:', error);
    my.showToast({
      type: 'fail',
      content: 'An error occurred',
      duration: 3000
    });
  },

  async initializeApp() {
    await this.loadAppState();
    await this.checkAppEnvironment();
  },

  async checkAppEnvironment() {
    try {
      const [networkInfo, systemInfo] = await Promise.all([
        my.getNetworkType(),
        my.getSystemInfo()
      ]);

      this.globalData.networkType = networkInfo.networkType;
      this.globalData.systemInfo = systemInfo;

      // Show warning if no network connection
      if (networkInfo.networkType === 'none') {
        my.showToast({
          type: 'fail',
          content: 'No network connection',
          duration: 2000
        });
      }
    } catch (error) {
      console.error('Environment check failed:', error);
    }
  },

  async loadAppState() {
    try {
      const [services, serviceChecks] = await Promise.all([
        my.getStorage({ key: 'services' }),
        my.getStorage({ key: 'service_checks' })
      ]);

      this.globalData.services = services.data || [];
      this.globalData.serviceChecks = serviceChecks.data || {};
    } catch (error) {
      console.error('Failed to load app state:', error);
      this.globalData.services = [];
      this.globalData.serviceChecks = {};
    }
  },

  async saveAppState() {
    try {
      await Promise.all([
        my.setStorage({
          key: 'services',
          data: this.globalData.services
        }),
        my.setStorage({
          key: 'service_checks',
          data: this.globalData.serviceChecks
        })
      ]);
    } catch (error) {
      console.error('Failed to save app state:', error);
    }
  },

  globalData: {
    services: [],
    serviceChecks: {},
    networkType: '',
    systemInfo: null
  }
});