// src/context/AppContext.jsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import { dbService } from '../services/db';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('login'); // login, client-dashboard, provider-dashboard, new-job, job-details, chat, profile
  const [jobs, setJobs] = useState([]);
  const [currentJobId, setCurrentJobId] = useState(null);
  const [chatJobId, setChatJobId] = useState(null);
  const [viewedUserId, setViewedUserId] = useState(null); // for viewing other people's profiles

  // Load session from localStorage if exists
  useEffect(() => {
    const savedSession = localStorage.getItem('necofi_session');
    if (savedSession) {
      const u = JSON.parse(savedSession);
      setUser(u);
      setView(u.role === 'client' ? 'client-dashboard' : 'provider-dashboard');
    }
    setJobs(dbService.getJobs());
  }, []);

  const refreshJobs = () => {
    setJobs(dbService.getJobs());
  };

  const handleLogin = (email, password) => {
    const result = dbService.login(email, password);
    if (result.success) {
      setUser(result.user);
      localStorage.setItem('necofi_session', JSON.stringify(result.user));
      setView(result.user.role === 'client' ? 'client-dashboard' : 'provider-dashboard');
      return { success: true };
    }
    return result;
  };

  const handleRegister = (userData) => {
    const result = dbService.register(userData);
    if (result.success) {
      setUser(result.user);
      localStorage.setItem('necofi_session', JSON.stringify(result.user));
      setView(result.user.role === 'client' ? 'client-dashboard' : 'provider-dashboard');
      return { success: true };
    }
    return result;
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('necofi_session');
    setView('login');
  };

  const handleCreateJob = (jobData) => {
    if (!user) return;
    const newJob = dbService.createJob({
      ...jobData,
      clientId: user.id,
      clientName: user.name,
      clientAvatar: user.avatar
    });
    refreshJobs();
    setView('client-dashboard');
    return newJob;
  };

  const handleApplyToJob = (jobId) => {
    if (!user || user.role !== 'provider') return;
    const result = dbService.applyToJob(jobId, user.id);
    if (result.success) {
      refreshJobs();
    }
    return result;
  };

  const handleAcceptCandidate = (jobId, providerId) => {
    const provider = dbService.getUserById(providerId);
    if (!provider) return { success: false, error: 'Proveedor no encontrado' };
    const result = dbService.acceptCandidate(jobId, providerId, provider.name);
    if (result.success) {
      refreshJobs();
    }
    return result;
  };

  const handleCompleteJob = (jobId) => {
    const result = dbService.completeJob(jobId);
    if (result.success) {
      refreshJobs();
    }
    return result;
  };

  const handleUpdateJobStatus = (jobId, status) => {
    const result = dbService.updateJobStatus(jobId, status);
    if (result.success) {
      refreshJobs();
    }
    return result;
  };

  const handlePayJob = (jobId) => {
    const result = dbService.payJob(jobId);
    if (result.success) {
      refreshJobs();
    }
    return result;
  };

  const handleSubmitReview = (jobId, targetId, rating, comment) => {
    if (!user) return { success: false, error: 'No autorizado' };
    const result = dbService.submitReview(jobId, user.id, targetId, rating, comment);
    if (result.success) {
      refreshJobs();
      const updatedSelf = dbService.getUserById(user.id);
      setUser(updatedSelf);
      localStorage.setItem('necofi_session', JSON.stringify(updatedSelf));
    }
    return result;
  };

  const handleDetailedReview = (jobId, targetId, ratingDetails, comment) => {
    if (!user) return { success: false, error: 'No autorizado' };
    const result = dbService.submitDetailedReview(jobId, user.id, targetId, ratingDetails, comment);
    if (result.success) {
      refreshJobs();
      const updatedSelf = dbService.getUserById(user.id);
      setUser(updatedSelf);
      localStorage.setItem('necofi_session', JSON.stringify(updatedSelf));
    }
    return result;
  };

  const handleSubmitVerification = (data) => {
    if (!user) return { success: false, error: 'No autorizado' };
    const result = dbService.submitIdentityVerification(user.id, data);
    if (result.success) {
      setUser(result.user);
      localStorage.setItem('necofi_session', JSON.stringify(result.user));
    }
    return result;
  };

  const handleApproveBiometrics = () => {
    if (!user) return { success: false, error: 'No autorizado' };
    const result = dbService.approveBiometricsVerification(user.id);
    if (result.success) {
      setUser(result.user);
      localStorage.setItem('necofi_session', JSON.stringify(result.user));
    }
    return result;
  };

  const navigateTo = (newView, params = {}) => {
    if (params.jobId) setCurrentJobId(params.jobId);
    if (params.chatJobId) setChatJobId(params.chatJobId);
    if (params.userId) setViewedUserId(params.userId);
    setView(newView);
  };

  // Get current job details
  const currentJob = jobs.find(j => j.id === currentJobId) || null;
  const chatJob = jobs.find(j => j.id === chatJobId) || null;
  const viewedUser = viewedUserId ? dbService.getUserById(viewedUserId) : null;

  return (
    <AppContext.Provider
      value={{
        user,
        view,
        jobs,
        currentJob,
        chatJob,
        viewedUser,
        login: handleLogin,
        register: handleRegister,
        logout: handleLogout,
        createJob: handleCreateJob,
        applyToJob: handleApplyToJob,
        acceptCandidate: handleAcceptCandidate,
        completeJob: handleCompleteJob,
        updateJobStatus: handleUpdateJobStatus,
        payJob: handlePayJob,
        submitReview: handleSubmitReview,
        submitDetailedReview: handleDetailedReview,
        submitIdentityVerification: handleSubmitVerification,
        approveBiometrics: handleApproveBiometrics,
        navigateTo,
        refreshJobs
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
