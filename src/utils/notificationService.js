// Notification service - handles all browser notifications and check-ins
// Manages permissions, settings, and sending different types of alerts

class NotificationService {
  constructor() {
    // Default notification preferences
    this.settings = {
      enabled: true,
      soundEnabled: true,
      checkInEnabled: true,
      checkInInterval: 30, // minutes (15, 30, or 45)
      pomodoroComplete: true,
      breakComplete: true,
    };
    
    // Load saved settings from storage
    this.loadSettings();
    
    // Timer for periodic check-ins
    this.checkInTimer = null;
  }

  // Load notification settings from local storage
  loadSettings() {
    const saved = localStorage.getItem('notificationSettings');
    if (saved) {
      try {
        this.settings = { ...this.settings, ...JSON.parse(saved) };
      } catch (e) {
        console.error('Failed to load notification settings:', e);
      }
    }
  }

  // Save notification settings to local storage
  saveSettings(newSettings) {
    this.settings = { ...this.settings, ...newSettings };
    localStorage.setItem('notificationSettings', JSON.stringify(this.settings));
  }

  // Get current settings
  getSettings() {
    return { ...this.settings };
  }

  // Ask the user for permission to show notifications
  async requestPermission() {
    if (!('Notification' in window)) {
      console.warn('Notifications not supported in this browser');
      return 'denied';
    }

    if (Notification.permission === 'granted') {
      return 'granted';
    }

    if (Notification.permission === 'denied') {
      return 'denied';
    }

    // Request permission from the user
    const permission = await Notification.requestPermission();
    return permission;
  }

  // Check if we're allowed to send notifications
  canSendNotifications() {
    return (
      'Notification' in window &&
      Notification.permission === 'granted' &&
      this.settings.enabled
    );
  }

  // Send a notification with the given title and options
  sendNotification(title, options = {}) {
    if (!this.canSendNotifications()) {
      console.log('Notifications not available or disabled');
      return null;
    }

    const defaultOptions = {
      icon: '/logo192.png',
      badge: '/logo192.png',
      requireInteraction: false,
      ...options,
    };

    try {
      const notification = new Notification(title, defaultOptions);
      
      // Bring the app into focus when notification is clicked
      notification.onclick = () => {
        window.focus();
        notification.close();
        
        // Run custom click handler if provided
        if (options.onClick) {
          options.onClick();
        }
      };

      return notification;
    } catch (error) {
      console.error('Failed to send notification:', error);
      return null;
    }
  }

  // Notify when a pomodoro work session completes
  notifyPomodoroComplete() {
    if (!this.settings.pomodoroComplete) return;

    this.sendNotification('🎉 Pomodoro Complete!', {
      body: 'Great work! Time for a well-deserved break.',
      tag: 'pomodoro-complete',
      requireInteraction: false,
    });
  }

  // Notify when break time is over
  notifyBreakComplete(breakDuration) {
    if (!this.settings.breakComplete) return;

    this.sendNotification('☕ Break Over', {
      body: `Your ${breakDuration}-minute break is done. Ready to start your next pomodoro?`,
      tag: 'break-complete',
      requireInteraction: false,
    });
  }

  // Check-in reminder to see if you're still working
  notifyCheckIn(taskName, onYes, onNo) {
    if (!this.settings.checkInEnabled) return;

    const notification = this.sendNotification('⏰ Still Working?', {
      body: `Are you still working on "${taskName}"?`,
      tag: 'check-in',
      requireInteraction: true, // Keep visible until user responds
      onClick: () => {
        // User clicked the notification - assume they're still working
        if (onYes) onYes();
      },
    });

    // Action buttons aren't widely supported yet, so we rely on the click handler
    return notification;
  }

  // Start periodic check-in reminders during work sessions
  startCheckInReminders(taskName, onYes, onNo) {
    // Clear any existing timer first
    this.stopCheckInReminders();

    if (!this.settings.checkInEnabled) {
      return;
    }

    // Convert minutes to milliseconds
    const intervalMs = this.settings.checkInInterval * 60 * 1000;

    console.log(`Starting check-in reminders every ${this.settings.checkInInterval} minutes`);

    this.checkInTimer = setInterval(() => {
      console.log('Sending check-in notification');
      this.notifyCheckIn(taskName, onYes, onNo);
    }, intervalMs);
  }

  // Stop check-in reminders
  stopCheckInReminders() {
    if (this.checkInTimer) {
      clearInterval(this.checkInTimer);
      this.checkInTimer = null;
      console.log('Stopped check-in reminders');
    }
  }

  // Daily streak reminder (future feature)
  notifyDailyStreak(streakDays) {
    this.sendNotification('🔥 Keep Your Streak!', {
      body: `You're on a ${streakDays}-day streak. Don't break it today!`,
      tag: 'daily-streak',
    });
  }

  // Task deadline approaching (future feature)
  notifyDeadlineApproaching(taskName, hoursRemaining) {
    this.sendNotification('⚠️ Deadline Approaching', {
      body: `"${taskName}" is due in ${hoursRemaining} hours!`,
      tag: 'deadline-warning',
      requireInteraction: true,
    });
  }

  // Test notification for the settings page
  sendTestNotification() {
    this.sendNotification('✅ Notifications Working!', {
      body: 'You\'ll receive notifications like this one when timers complete.',
      tag: 'test-notification',
    });
  }
}

// Single instance used throughout the app
const notificationService = new NotificationService();

export default notificationService;
