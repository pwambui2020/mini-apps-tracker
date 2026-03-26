import { serviceAPI } from '../../services/api';
import { formatDate, STATUS } from '../../utils/index';

Page({
  data: {
    loading: true,
    service: null,
    timeRanges: [
      { value: 'week', label: 'Week' },
      { value: 'month', label: 'Month' },
      { value: '3months', label: '3 Months' }
    ],
    currentTimeRange: 'week',
    history: {
      checks: [],
      uptime: 0,
      avgResponseTime: 0
    }
  },

  async onLoad(query) {
    if (!query.id) {
      my.navigateBack();
      return;
    }

    const app = getApp();
    const service = app.globalData.services.find(s => s.id === Number(query.id));
    
    if (!service) {
      my.navigateBack();
      return;
    }

    this.setData({ service });
    await this.loadServiceHistory();
  },

  async loadServiceHistory() {
    this.setData({ loading: true });
    
    try {
      const history = await serviceAPI.getServiceHistory(
        this.data.service.id,
        this.data.currentTimeRange
      );

      const processedChecks = history.checks.map(check => ({
        ...check,
        formattedDate: formatDate(check.timestamp),
        statusClass: check.status === STATUS.UP ? 'success' : 'error'
      }));

      this.setData({
        loading: false,
        history: {
          ...history,
          checks: processedChecks
        }
      });
    } catch (error) {
      this.setData({ loading: false });
      my.showToast({
        type: 'fail',
        content: 'Failed to load history'
      });
    }
  },

  async onTimeRangeChange(event) {
    const { value } = event.target.dataset;
    this.setData({ currentTimeRange: value });
    await this.loadServiceHistory();
  },

  async onPullDownRefresh() {
    await this.loadServiceHistory();
    my.stopPullDownRefresh();
  },

  onShareAppMessage() {
    const { service } = this.data;
    return {
      title: `${service.name} Status`,
      path: `/pages/statistics/statistics?id=${service.id}`
    };
  }
});