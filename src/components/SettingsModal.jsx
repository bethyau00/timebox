// SettingsModal.jsx - Settings modal that slides in from right
import React, { useState, useEffect } from 'react';
import { Settings, Bell, Volume2, Clock, TestTube2, X } from 'lucide-react';
import notificationService from '../utils/notificationService';

function SettingsModal({ isOpen, onClose }) {
  const [notificationSettings, setNotificationSettings] = useState(
    notificationService.getSettings()
  );
  const [permissionStatus, setPermissionStatus] = useState(Notification.permission);

  // Check permission status on mount
  useEffect(() => {
    setPermissionStatus(Notification.permission);
  }, []);

  // Update notification settings
  const updateSettings = (newSettings) => {
    setNotificationSettings(newSettings);
    notificationService.saveSettings(newSettings);
  };

  // Request notification permission
  const handleRequestPermission = async () => {
    const permission = await notificationService.requestPermission();
    setPermissionStatus(permission);
    
    if (permission === 'granted') {
      notificationService.sendTestNotification();
    }
  };

  // Test notification
  const handleTestNotification = () => {
    if (permissionStatus !== 'granted') {
      handleRequestPermission();
    } else {
      notificationService.sendTestNotification();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="fixed inset-y-0 right-0 z-50 w-full sm:max-w-lg border-l bg-background shadow-2xl animate-in slide-in-from-right duration-300">
        <div className="flex flex-col h-full">
          {/* Modal Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <Settings className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold tracking-tight">Notification Settings</h2>
            </div>
            <button 
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all hover:bg-accent h-9 w-9 text-muted-foreground hover:text-foreground"
              aria-label="Close settings"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Permission Request Banner */}
            {permissionStatus !== 'granted' && (
              <div className="mb-6 rounded-lg border bg-muted/50 p-4 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {permissionStatus === 'denied' 
                    ? 'Notifications blocked. Update browser settings to enable.'
                    : 'Enable browser notifications to get started'}
                </p>
                {permissionStatus === 'default' && (
                  <button
                    onClick={handleRequestPermission}
                    className="inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 ml-4"
                  >
                    <Bell className="h-4 w-4" />
                    Enable
                  </button>
                )}
              </div>
            )}

            {/* Notification Settings */}
            {permissionStatus === 'granted' && (
              <div className="rounded-xl border bg-card shadow-sm">
                <div className="p-6">
                  <div className="space-y-0 divide-y">
                    {/* Enable All Notifications */}
                    <div className="flex items-center justify-between py-4">
                      <div className="flex items-center gap-2">
                        <Bell className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Enable Notifications</span>
                      </div>
                      <button
                        onClick={() => updateSettings({ ...notificationSettings, enabled: !notificationSettings.enabled })}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          notificationSettings.enabled ? 'bg-primary' : 'bg-muted'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-background transition-transform ${
                            notificationSettings.enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Sound Effects */}
                    <div className="flex items-center justify-between py-4">
                      <div className="flex items-center gap-2">
                        <Volume2 className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Sound Effects</span>
                      </div>
                      <button
                        onClick={() => updateSettings({ ...notificationSettings, soundEnabled: !notificationSettings.soundEnabled })}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          notificationSettings.soundEnabled ? 'bg-primary' : 'bg-muted'
                        }`}
                        disabled={!notificationSettings.enabled}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-background transition-transform ${
                            notificationSettings.soundEnabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Pomodoro Complete */}
                    <div className="flex items-center justify-between py-4">
                      <div className="flex items-center gap-2">
                        <Bell className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Pomodoro Complete</span>
                      </div>
                      <button
                        onClick={() => updateSettings({ ...notificationSettings, pomodoroComplete: !notificationSettings.pomodoroComplete })}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          notificationSettings.pomodoroComplete ? 'bg-primary' : 'bg-muted'
                        }`}
                        disabled={!notificationSettings.enabled}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-background transition-transform ${
                            notificationSettings.pomodoroComplete ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Break Complete */}
                    <div className="flex items-center justify-between py-4">
                      <div className="flex items-center gap-2">
                        <Bell className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Break Complete</span>
                      </div>
                      <button
                        onClick={() => updateSettings({ ...notificationSettings, breakComplete: !notificationSettings.breakComplete })}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          notificationSettings.breakComplete ? 'bg-primary' : 'bg-muted'
                        }`}
                        disabled={!notificationSettings.enabled}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-background transition-transform ${
                            notificationSettings.breakComplete ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Check-in Reminders */}
                    <div className="flex items-center justify-between py-4">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Check-in Reminders</span>
                      </div>
                      <button
                        onClick={() => updateSettings({ ...notificationSettings, checkInEnabled: !notificationSettings.checkInEnabled })}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          notificationSettings.checkInEnabled ? 'bg-primary' : 'bg-muted'
                        }`}
                        disabled={!notificationSettings.enabled}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-background transition-transform ${
                            notificationSettings.checkInEnabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Check-in Interval */}
                    {notificationSettings.checkInEnabled && (
                      <div className="flex items-center justify-between py-4">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium">Check-in Interval</span>
                        </div>
                        <select
                          value={notificationSettings.checkInInterval}
                          onChange={(e) => updateSettings({ ...notificationSettings, checkInInterval: parseInt(e.target.value) })}
                          className="h-9 w-24 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                          disabled={!notificationSettings.enabled}
                        >
                          <option value={15}>15 min</option>
                          <option value={30}>30 min</option>
                          <option value={45}>45 min</option>
                        </select>
                      </div>
                    )}

                    {/* Test Notification */}
                    <div className="pt-4">
                      <button
                        onClick={handleTestNotification}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4"
                      >
                        <TestTube2 className="h-4 w-4" />
                        Test Notification
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default SettingsModal;
