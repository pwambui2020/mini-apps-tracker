import { serviceAPI } from '../../services/api';

Page({
  data: {
    formData: {
      serviceName: '',
      url: '',
      frequency: '',
      expectedStatus: '200',
      description: ''
    },
    frequencyOptions: [
      { value: 'hourly', label: 'Hourly' },
      { value: 'daily', label: 'Daily' },
      { value: 'weekly', label: 'Weekly' }
    ],
    errors: {}
  },

  onLoad() {
    my.setNavigationBar({
      title: 'Add New Service'
    });
  },

  validateForm() {
    const { serviceName, url, frequency } = this.data.formData;
    const errors = {};

    if (!serviceName.trim()) {
      errors.serviceName = 'Service name is required';
    }

    if (!url.trim()) {
      errors.url = 'URL is required';
    } else if (!/^https?:\/\/.+/.test(url)) {
      errors.url = 'Please enter a valid URL starting with http:// or https://';
    }

    if (!frequency) {
      errors.frequency = 'Check frequency is required';
    }

    this.setData({ errors });
    return Object.keys(errors).length === 0;
  },

  onInput(e) {
    const { field } = e.target.dataset;
    const { value } = e.detail;

    this.setData({
      [`formData.${field}`]: value,
      [`errors.${field}`]: ''
    });
  },

  async onSubmit() {
    if (!this.validateForm()) {
      my.showToast({
        type: 'fail',
        content: 'Please fix the errors in the form'
      });
      return;
    }

    try {
      const success = await serviceAPI.saveService(this.data.formData);
      
      if (success) {
        my.showToast({
          type: 'success',
          content: 'Service added successfully'
        });
        my.navigateBack();
      }
    } catch (error) {
      my.showToast({
        type: 'fail',
        content: 'Failed to add service'
      });
    }
  },

  onReset() {
    this.setData({
      formData: {
        serviceName: '',
        url: '',
        frequency: '',
        expectedStatus: '200',
        description: ''
      },
      errors: {}
    });
  }
});