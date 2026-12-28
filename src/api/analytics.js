import api from './axios';

export const getAnalyticsData = async (params = {}) => {
    const response = await api.get('/api/analytics/', { params });
    return response.data;
};

export const exportAnalyticsPdf = async (params = {}) => {
    const response = await api.get('/api/analytics/export-pdf', {
        params,
        responseType: 'blob',
        timeout: 30000,
    });
    return response;
};

export const emailAnalyticsReport = async (payload = {}) => {
    const response = await api.post('/api/analytics/email-report', payload, {
        timeout: 30000,
    });
    return response.data;
};

export const updateReportPreferences = async (monthlyReportEnabled) => {
    const response = await api.patch('/api/analytics/report-preferences', {
        monthly_report_enabled: Boolean(monthlyReportEnabled),
    });
    return response.data;
};
