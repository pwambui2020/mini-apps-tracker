import { serviceAPI } from '../../services/api';

Page({
  data: {
    services: [],
    totalServices: 0,
    averageUptime: 0,
    issuesCount: 0,
    loading: true
  },

  onLoad() {
    // Add network status listener
    my.onNetworkStatusChange(this.handleNetworkChange);
    this.loadServices();
  },

  onShow() {
    // Refresh data when page shows
    this.loadServices();
  },

  onUnload() {
    // Clean up listeners
    my.offNetworkStatusChange(this.handleNetworkChange);
  },

  async loadServices() {
    try {
      this.setData({ loading: true });
      const app = getApp();
      const updatedServices = await serviceAPI.checkAllServices(app.globalData.services);
      
      // Update global data
      app.globalData.services = updatedServices;
      
      // Calculate statistics
      const totalServices = updatedServices.length;
      const issuesCount = updatedServices.filter(s => s.status === 'down').length;
      const uptimes = updatedServices.map(s => s.uptime || 0);
      const averageUptime = uptimes.length 
        ? Math.round(uptimes.reduce((a, b) => a + b, 0) / uptimes.length) 
        : 0;

      this.setData({
        services: updatedServices,
        totalServices,
        averageUptime,
        issuesCount,
        loading: false
      });
    } catch (error) {
      my.showToast({
        type: 'fail',
        content: 'Failed to load services'
      });
      this.setData({ loading: false });
    }
  },

  handleNetworkChange({ isConnected, networkType }) {
    if (!isConnected) {
      my.showToast({
        type: 'fail',
        content: 'Network connection lost'
      });
    } else {
      this.loadServices();
    }
  },

  onServiceTap(service) {
    my.navigateTo({
      url: `/pages/statistics/statistics?id=${service.id}`
    });
  },

  onAddService() {
    my.navigateTo({
      url: '/pages/service-form/service-form'
    });
  },

  onPullDownRefresh() {
    this.loadServices().then(() => {
      my.stopPullDownRefresh();
    });
  }
});