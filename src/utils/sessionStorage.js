// Handles all storage and retrieval of pomodoro session data
import { format, formatDistanceToNow, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfDay, endOfDay, differenceInDays } from 'date-fns';

// Structure of each session stored:
// {
//   id: unique reference number
//   taskId: which task this session belongs to
//   taskName: name of the task
//   timestamp: when it happened (ISO string format)
//   duration: how long it lasted (seconds)
//   estimatedDuration: how long we thought it would take (seconds)
//   completedPomodoros: number of pomodoros completed
//   notes: any reflections written afterwards
//   focusQuality: rating from 1-5 for focus level
//   productivity: percentage rating (1-100)
//   tags: labels/categories (array)
//   obstacles: what got in the way
//   pinned: whether pinned to top (boolean)
//   archived: whether archived from main view
//   category: task category (e.g., Essay, Programming)
// }

// Main session storage object with various functions
export const sessionStorage = {
  // Fetch all sessions from browser storage
  getSessions() {
    // Look in localStorage for saved sessions
    const sessions = localStorage.getItem('sessions');
    // Parse JSON if exists, otherwise return empty array
    return sessions ? JSON.parse(sessions) : [];
  },

  // Save sessions to browser storage
  saveSessions(sessions) {
    // Convert to JSON and store
    localStorage.setItem('sessions', JSON.stringify(sessions));
  },

  // Add a new session
  addSession(sessionData) {
    // Get existing sessions
    const sessions = this.getSessions();
    // Create new session with auto-generated fields
    const newSession = {
      id: Date.now(), // Unique ID from timestamp
      timestamp: new Date().toISOString(), // Current time
      pinned: false, // Not pinned by default
      archived: false, // Not archived by default
      ...sessionData // Include all provided data
    };
    // Add to start of list (shows first)
    sessions.unshift(newSession);
    // Save updated list
    this.saveSessions(sessions);
    // Return the new session
    return newSession;
  },

  // Update an existing session
  updateSession(id, updates) {
    // Get all sessions
    const sessions = this.getSessions();
    // Map through and update the matching one
    const updatedSessions = sessions.map(session =>
      // If this is the session we want
      session.id === id ? { ...session, ...updates } // Merge updates
      : session // Otherwise leave unchanged
    );
    // Save the updated list
    this.saveSessions(updatedSessions);
  },

  // Delete a session permanently
  deleteSession(id) {
    // Get all sessions
    const sessions = this.getSessions();
    // Filter out the one to delete
    const filteredSessions = sessions.filter(session => session.id !== id);
    // Save the filtered list
    this.saveSessions(filteredSessions);
  },

  // Get sessions within a date range
  getSessionsByDateRange(startDate, endDate) {
    // Get all sessions
    const sessions = this.getSessions();
    // Filter to those within range
    return sessions.filter(session => {
      // Parse the timestamp
      const sessionDate = new Date(session.timestamp);
      // Check if within range
      return sessionDate >= startDate && sessionDate <= endDate;
    });
  },

  // Get only today's sessions
  getTodaySessions() {
    // Use date range with today's boundaries
    return this.getSessionsByDateRange(startOfDay(new Date()), endOfDay(new Date()));
  },

  // Get this week's sessions
  getThisWeekSessions() {
    // Use date range with week boundaries
    return this.getSessionsByDateRange(startOfWeek(new Date()), endOfWeek(new Date()));
  },

  // Get this month's sessions
  getThisMonthSessions() {
    // Use date range with month boundaries
    return this.getSessionsByDateRange(startOfMonth(new Date()), endOfMonth(new Date()));
  },

  // Get all sessions for a specific task
  getSessionsByTask(taskId) {
    // Get all sessions
    const sessions = this.getSessions();
    // Filter to matching task ID
    return sessions.filter(session => session.taskId === taskId);
  },

  // Get sessions in a category
  getSessionsByCategory(category) {
    // Get all sessions
    const sessions = this.getSessions();
    // Filter to matching category
    return sessions.filter(session => session.category === category);
  },

  // Get sessions with a specific tag
  getSessionsByTag(tag) {
    // Get all sessions
    const sessions = this.getSessions();
    // Filter to those with this tag
    return sessions.filter(session => session.tags && session.tags.includes(tag));
  },

  // Get sessions with minimum focus quality
  getSessionsByFocusQuality(minQuality) {
    // Get all sessions
    const sessions = this.getSessions();
    // Filter to those meeting quality threshold
    return sessions.filter(session => session.focusQuality >= minQuality);
  },

  // Search sessions for text
  searchSessions(query) {
    // Get all sessions
    const sessions = this.getSessions();
    // Convert query to lowercase for matching
    const lowerQuery = query.toLowerCase();
    // Filter to sessions containing the query
    return sessions.filter(session => 
      // Check task name
      session.taskName.toLowerCase().includes(lowerQuery) ||
      // Check notes
      (session.notes && session.notes.toLowerCase().includes(lowerQuery)) ||
      // Check tags
      (session.tags && session.tags.some(tag => tag.toLowerCase().includes(lowerQuery))) ||
      // Check obstacles
      (session.obstacles && session.obstacles.toLowerCase().includes(lowerQuery))
    );
  },

  // Get pinned sessions
  getPinnedSessions() {
    // Get all sessions
    const sessions = this.getSessions();
    // Filter to pinned and not archived
    return sessions.filter(session => session.pinned && !session.archived);
  },

  // Get archived sessions
  getArchivedSessions() {
    // Get all sessions
    const sessions = this.getSessions();
    // Filter to archived ones
    return sessions.filter(session => session.archived);
  },

  // Get active sessions (not archived)
  getActiveSessions() {
    // Get all sessions
    const sessions = this.getSessions();
    // Filter to non-archived
    return sessions.filter(session => !session.archived);
  },

  // Auto-archive sessions older than 30 days
  // Keeps the active list tidy without losing data
  autoArchiveOldSessions() {
    // Get all sessions
    const sessions = this.getSessions();
    // Calculate date 30 days ago
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    // Map through and archive old ones
    const updatedSessions = sessions.map(session => {
      // Parse session date
      const sessionDate = new Date(session.timestamp);
      // If older than 30 days and not pinned
      if (sessionDate < thirtyDaysAgo && !session.pinned) {
        // Mark as archived
        return { ...session, archived: true };
      }
      // Otherwise leave as is
      return session;
    });
    
    // Save updated list
    this.saveSessions(updatedSessions);
  },

  // Get list of all unique tags used
  getAllTags() {
    // Get all sessions
    const sessions = this.getSessions();
    // Use Set to collect unique tags
    const tagSet = new Set();
    // Go through each session
    sessions.forEach(session => {
      // If session has tags
      if (session.tags) {
        // Add each to the set
        session.tags.forEach(tag => tagSet.add(tag));
      }
    });
    // Convert to array and sort
    return Array.from(tagSet).sort();
  },

  // Get statistics for sessions
  getStatistics(sessions = null) {
    const sessionsToAnalyze = sessions || this.getActiveSessions();
    
    if (sessionsToAnalyze.length === 0) {
      return {
        totalSessions: 0,
        totalFocusTime: 0,
        averageFocusQuality: 0,
        averageProductivity: 0,
        totalPomodoros: 0,
        estimatedVsActualVariance: 0
      };
    }

    const totalFocusTime = sessionsToAnalyze.reduce((sum, s) => sum + (s.duration || 0), 0);
    const totalPomodoros = sessionsToAnalyze.reduce((sum, s) => sum + (s.completedPomodoros || 0), 0);
    
    const sessionsWithFocusQuality = sessionsToAnalyze.filter(s => s.focusQuality);
    const averageFocusQuality = sessionsWithFocusQuality.length > 0
      ? sessionsWithFocusQuality.reduce((sum, s) => sum + s.focusQuality, 0) / sessionsWithFocusQuality.length
      : 0;

    const sessionsWithProductivity = sessionsToAnalyze.filter(s => s.productivity);
    const averageProductivity = sessionsWithProductivity.length > 0
      ? sessionsWithProductivity.reduce((sum, s) => sum + s.productivity, 0) / sessionsWithProductivity.length
      : 0;

    // Calculate estimated vs actual variance
    const sessionsWithEstimates = sessionsToAnalyze.filter(s => s.estimatedDuration && s.duration);
    const estimatedVsActualVariance = sessionsWithEstimates.length > 0
      ? sessionsWithEstimates.reduce((sum, s) => {
          const variance = ((s.duration - s.estimatedDuration) / s.estimatedDuration) * 100;
          return sum + variance;
        }, 0) / sessionsWithEstimates.length
      : 0;

    return {
      totalSessions: sessionsToAnalyze.length,
      totalFocusTime,
      averageFocusQuality: Math.round(averageFocusQuality * 10) / 10,
      averageProductivity: Math.round(averageProductivity),
      totalPomodoros,
      estimatedVsActualVariance: Math.round(estimatedVsActualVariance)
    };
  },

  // Get best session of the week
  getBestSessionOfWeek() {
    const weekSessions = this.getThisWeekSessions();
    if (weekSessions.length === 0) return null;

    // Sort by focus quality and productivity combined
    return weekSessions.sort((a, b) => {
      const scoreA = (a.focusQuality || 0) * 20 + (a.productivity || 0);
      const scoreB = (b.focusQuality || 0) * 20 + (b.productivity || 0);
      return scoreB - scoreA;
    })[0];
  },

  // Get current streak (consecutive days with sessions)
  getSessionStreak() {
    const sessions = this.getActiveSessions();
    if (sessions.length === 0) return 0;

    // Sort sessions by date (newest first)
    const sortedSessions = [...sessions].sort((a, b) => 
      new Date(b.timestamp) - new Date(a.timestamp)
    );

    // Get unique dates
    const uniqueDates = [...new Set(sortedSessions.map(s => 
      format(new Date(s.timestamp), 'yyyy-MM-dd')
    ))].sort().reverse();

    if (uniqueDates.length === 0) return 0;

    // Check if today or yesterday has a session
    const today = format(new Date(), 'yyyy-MM-dd');
    const yesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd');
    
    if (uniqueDates[0] !== today && uniqueDates[0] !== yesterday) {
      return 0; // Streak broken
    }

    let streak = 1;
    for (let i = 1; i < uniqueDates.length; i++) {
      const daysDiff = differenceInDays(
        new Date(uniqueDates[i - 1]),
        new Date(uniqueDates[i])
      );
      if (daysDiff === 1) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  },

  // Get most productive time of day
  getMostProductiveTimeOfDay() {
    const sessions = this.getActiveSessions();
    const hourCounts = Array(24).fill(0);
    
    sessions.forEach(session => {
      const hour = new Date(session.timestamp).getHours();
      hourCounts[hour]++;
    });

    const maxCount = Math.max(...hourCounts);
    if (maxCount === 0) return null;

    const peakHour = hourCounts.indexOf(maxCount);
    return peakHour;
  },

  // Get category distribution
  getCategoryDistribution() {
    const sessions = this.getActiveSessions();
    const categoryTime = {};

    sessions.forEach(session => {
      const category = session.category || 'Uncategorised';
      categoryTime[category] = (categoryTime[category] || 0) + (session.duration || 0);
    });

    return categoryTime;
  },

};

// Helper to format relative time
export const formatRelativeTime = (timestamp) => {
  try {
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
  } catch {
    return 'Unknown';
  }
};

// Helper to format duration
export const formatDuration = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
};
