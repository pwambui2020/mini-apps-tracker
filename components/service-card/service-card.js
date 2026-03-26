Component({
  mixins: [],
  data: {
    formattedDate: ''
  },
  props: {
    service: null,
    onTap: () => {}
  },
  didMount() {
    this.updateFormattedDate();
  },
  didUpdate(prevProps) {
    if (prevProps.service?.lastCheck !== this.props.service?.lastCheck) {
      this.updateFormattedDate();
    }
  },
  methods: {
    handleTap() {
      const { onTap, service } = this.props;
      onTap(service);
    },
    updateFormattedDate() {
      if (!this.props.service?.lastCheck) return;
      
      const date = new Date(this.props.service.lastCheck);
      const formatted = date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      
      this.setData({ formattedDate: formatted });
    }
  }
});