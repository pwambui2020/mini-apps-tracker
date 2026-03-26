export const STATUS = {
  UP: 'up',
  DOWN: 'down',
  PENDING: 'pending'
};

export const checkServiceStatus = async (url, expectedStatus = 200) => {
  try {
    const startTime = Date.now();
    const response = await my.request({
      url,
      method: 'GET',
      timeout: 5000,
      dataType: 'json'
    });
    const endTime = Date.now();

    return {
      status: response.status === expectedStatus ? STATUS.UP : STATUS.DOWN,
      responseTime: endTime - startTime,
      statusCode: response.status,
      timestamp: new Date()
    };
  } catch (error) {
    return {
      status: STATUS.DOWN,
      responseTime: 0,
      error: error.message,
      timestamp: new Date()
    };
  }
};

export const calculateUptime = (checks, timeRange = 'week') => {
  if (!checks || checks.length === 0) return 0;

  const now = new Date();
  const ranges = {
    week: 7,
    month: 30,
    '3months': 90
  };
  
  const days = ranges[timeRange] || 7;
  const cutoff = new Date(now.setDate(now.getDate() - days));
  
  const recentChecks = checks.filter(check => 
    new Date(check.timestamp) >= cutoff
  );

  if (recentChecks.length === 0) return 0;

  const upChecks = recentChecks.filter(check => 
    check.status === STATUS.UP
  );

  return Math.round((upChecks.length / recentChecks.length) * 100);
};

export const formatDate = (date) => {
  if (!date) return '';
  const d = new Date(date);
  
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const getResponseTimeStatus = (responseTime) => {
  if (responseTime < 300) return 'good';
  if (responseTime < 1000) return 'warning';
  return 'error';
};

export const calculateAverageResponseTime = (checks) => {
  if (!checks || checks.length === 0) return 0;
  
  const validChecks = checks.filter(check => 
    check.responseTime && check.responseTime > 0
  );
  
  if (validChecks.length === 0) return 0;
  
  const sum = validChecks.reduce((acc, check) => 
    acc + check.responseTime, 0
  );
  
  return Math.round(sum / validChecks.length);
};