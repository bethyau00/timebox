// Bring in React and its tools for managing state and side effects
import React, { useState, useEffect } from 'react';
// Import all the icons needed needed for the interface
import { 
  FileText, Clock, TrendingUp, Search, Filter, 
  Pin, ChevronDown, ChevronUp, Star, Flame, Award,
  Target, Zap, Tag, AlertCircle
} from "lucide-react";
// Import our custom button component
import { Button } from "./components/ui/button";
// Import session storage utilities for saving and retrieving session data
import { sessionStorage, formatRelativeTime, formatDuration } from './utils/sessionStorage';
// Import date formatting tool
import { format } from "date-fns";
// Import charting components to display focus quality trends
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

// This is the Sessions View component - it shows a history of all completed pomodoro sessions
const SessionsView = ({ tasks }) => {
  // State to store all sessions
  const [sessions, setSessions] = useState([]);
  // State to store sessions after filtering (based on search/filters)
  const [filteredSessions, setFilteredSessions] = useState([]);
  // State to remember what the user is searching for
  const [searchQuery, setSearchQuery] = useState('');
  // State to remember which date range filter is active (all/today/week/month)
  const [filterDateRange, setFilterDateRange] = useState("all");
  // State to remember which category filter is active
  const [filterCategory, setFilterCategory] = useState("all");
  // State to remember minimum focus quality filter (0-5)
  const [filterFocusQuality, setFilterFocusQuality] = useState(0);
  // State to remember which tag filter is active
  const [filterTag, setFilterTag] = useState("all");
  // State to track which sessions are expanded to show full details
  const [expandedSessions, setExpandedSessions] = useState(new Set());
  // State to store calculated statistics about the sessions
  const [statistics, setStatistics] = useState(null);
  // State to remember if the filters panel is visible
  const [showFilters, setShowFilters] = useState(false);
  // State to store all available tags from sessions
  const [availableTags, setAvailableTags] = useState([]);
  // State to store all available categories from sessions
  const [availableCategories, setAvailableCategories] = useState([]);

  // When the component first loads, run this code once
  useEffect(() => {
    // Load all the saved sessions from storage
    loadSessions();
    // Automatically tidy up old sessions (archive anything really old)
    sessionStorage.autoArchiveOldSessions();
  }, []); // Empty array means "only run once when component appears"

  // Function to load sessions from storage
  const loadSessions = () => {
    // Get all active (non-archived) sessions
    const allSessions = sessionStorage.getActiveSessions();
    // Remember all sessions in state
    setSessions(allSessions);
    // Initially, filtered sessions are the same as all sessions
    setFilteredSessions(allSessions);
    
    // Calculate overall statistics (total time, average focus, etc.)
    const stats = sessionStorage.getStatistics(allSessions);
    // Remember the statistics
    setStatistics(stats);
    
    // Get all unique tags that have been used
    setAvailableTags(sessionStorage.getAllTags());
    // Get all unique categories from the sessions (filter out empty values)
    const categories = [...new Set(allSessions.map(s => s.category).filter(Boolean))];
    // Remember the categories
    setAvailableCategories(categories);
  };

  // Whenever any filter changes, re-apply all filters to the sessions
  useEffect(() => {
    // Start with a copy of all sessions
    let filtered = [...sessions];

    // If a date range is selected (not "all")
    if (filterDateRange !== 'all') {
      const now = new Date();
      // Filter based on which date range was chosen
      switch (filterDateRange) {
        case "today":
          // Only keep today's sessions
          filtered = sessionStorage.getTodaySessions();
          break;
        case "week":
          // Only keep this week's sessions
          filtered = sessionStorage.getThisWeekSessions();
          break;
        case "month":
          // Only keep this month's sessions
          filtered = sessionStorage.getThisMonthSessions();
          break;
        default:
          break;
      }
    }

    // If a specific category is selected
    if (filterCategory !== "all") {
      // ...only keep sessions that match this category
      filtered = filtered.filter(s => s.category === filterCategory);
    }

    // If a minimum focus quality is set
    if (filterFocusQuality > 0) {
      // Only keep sessions with focus quality at or above this level
      filtered = filtered.filter(s => s.focusQuality >= filterFocusQuality);
    }

    // If a specific tag is selected
    if (filterTag !== "all") {
      // Only keep sessions that have this tag
      filtered = filtered.filter(s => s.tags && s.tags.includes(filterTag));
    }

    // If there's a search query
    if (searchQuery) {
      // Search through sessions and only keep ones that match the search
      filtered = sessionStorage.searchSessions(searchQuery).filter(s => 
        filtered.some(f => f.id === s.id)
      );
    }

    // Update the filtered sessions
    setFilteredSessions(filtered);
    
    // Recalculate statistics based on the filtered results
    const stats = sessionStorage.getStatistics(filtered);
    setStatistics(stats);
  }, [sessions, searchQuery, filterDateRange, filterCategory, filterFocusQuality, filterTag]); // Run whenever any of these change

  // Function to expand or collapse a session's details
  const toggleExpanded = (sessionId) => {
    // Create a new copy of the expanded sessions set
    const newExpanded = new Set(expandedSessions);
    // If this session is already expanded
    if (newExpanded.has(sessionId)) {
      // Remove it (collapse it)
      newExpanded.delete(sessionId);
    } else {
      // Add it (expand it)
      newExpanded.add(sessionId);
    }
    // Update the state with the new set
    setExpandedSessions(newExpanded);
  };

  // Function to pin or unpin a session (pinned sessions appear at the top)
  const togglePin = (sessionId) => {
    // Find the session we're toggling
    const session = sessions.find(s => s.id === sessionId);
    // Update the session with the opposite pin status
    sessionStorage.updateSession(sessionId, { pinned: !session.pinned });
    // Reload all sessions to reflect the change
    loadSessions();
  };

  // Function to delete a session permanently
  const deleteSession = (sessionId) => {
    // Ask the user to confirm they really want to delete it
    if (window.confirm("Delete this session?")) {
      // If confirmed, remove it from storage
      sessionStorage.deleteSession(sessionId);
      // Reload all sessions to update the display
      loadSessions();
    }
  };

  // Get the current streak (how many days in a row the user has done sessions)
  const streak = sessionStorage.getSessionStreak();
  // Get the best session from this week (highest focus quality)
  const bestSession = sessionStorage.getBestSessionOfWeek();

  // Function to prepare data for the focus quality trend chart
  // This shows how focus quality has changed over the last 30 sessions
  const getFocusQualityTrendData = () => {
    // Get the last 30 sessions that have a focus quality rating
    const recentSessions = sessions
      .filter(s => s.focusQuality) // Only sessions with a rating
      .slice(0, 30) // Take first 30
      .reverse(); // Reverse to show oldest first (for left-to-right chart)
    
    // Convert sessions into chart data format
    return recentSessions.map((session, index) => ({
      name: `S${index + 1}`, // Label like "S1", "S2", etc.
      quality: session.focusQuality, // The rating (1-5)
      date: format(new Date(session.timestamp), "MMM d") // Nice date format
    }));
  };

  // Function to get category distribution data (how time is spread across categories)
  const getCategoryData = () => {
    // Get the distribution from storage (category name -> total seconds)
    const distribution = sessionStorage.getCategoryDistribution();
    // Convert to an array of objects with minutes instead of seconds
    return Object.entries(distribution).map(([category, seconds]) => ({
      category, // Category name
      minutes: Math.round(seconds / 60) // Convert seconds to minutes
    }));
  };

  // Function to display focus quality as a row of dots (visual rating)
  const renderFocusQuality = (quality) => {
    return (
      <div className="flex items-center gap-1">
        {/* Create 5 dots, one for each possible rating level */}
        {[1, 2, 3, 4, 5].map(i => (
          <div
            key={i}
            // Filled dot if rating is at or above this number, empty outline otherwise
            className={`w-2 h-2 rounded-full transition-all ${
              i <= quality
                ? "bg-foreground" // Filled dot
                : "border border-muted-foreground/30" // Empty outline
            }`}
          />
        ))}
      </div>
    );
  };

  // Sort the sessions for display: pinned ones first, then by most recent date
  const sortedSessions = [...filteredSessions].sort((a, b) => {
    // If a is pinned and b isn't, a comes first
    if (a.pinned && !b.pinned) return -1;
    // If b is pinned and a isn't, b comes first
    if (!a.pinned && b.pinned) return 1;
    // If both have same pin status, sort by date (newest first)
    return new Date(b.timestamp) - new Date(a.timestamp);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-primary/10 p-2">
          <FileText className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Sessions</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Track and reflect on your focus sessions
          </p>
        </div>
      </div>

      {/* Statistics Dashboard */}
      {statistics && sessions.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-xl border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <Clock className="h-4 w-4" />
              <span>Total Time</span>
            </div>
            <div className="text-2xl font-bold">{formatDuration(statistics.totalFocusTime)}</div>
          </div>

          <div className="rounded-xl border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <Star className="h-4 w-4" />
              <span>Avg Focus</span>
            </div>
            <div className="text-2xl font-bold">{statistics.averageFocusQuality}/5</div>
          </div>

          <div className="rounded-xl border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <Flame className="h-4 w-4" />
              <span>Streak</span>
            </div>
            <div className="text-2xl font-bold">{streak} days</div>
          </div>

          <div className="rounded-xl border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <Target className="h-4 w-4" />
              <span>Sessions</span>
            </div>
            <div className="text-2xl font-bold">{statistics.totalSessions}</div>
          </div>
        </div>
      )}

      {/* Best Session Highlight */}
      {bestSession && (
        <div className="rounded-xl border bg-gradient-to-r from-card to-muted/30 p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <Award className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold mb-1">Best Session This Week</h3>
              <p className="text-sm text-muted-foreground mb-2">{bestSession.taskName}</p>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3" />
                  <span>{bestSession.focusQuality}/5</span>
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  <span>{bestSession.productivity}%</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>{formatDuration(bestSession.duration)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Data Visualisations */}
      {sessions.length > 0 && (
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Focus Quality Trend
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={getFocusQualityTrendData()}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
              <YAxis domain={[0, 5]} stroke="#6b7280" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="quality" 
                stroke="#000" 
                strokeWidth={2}
                dot={{ fill: '#000', r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Search and Filters */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search sessions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-lg border border-input bg-background text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          {/* Filter Toggle */}
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="gap-2"
          >
            <Filter className="h-4 w-4" />
            Filters
            {showFilters ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>

        {/* Filter Options */}
        {showFilters && (
          <div className="rounded-xl border bg-card p-4 shadow-sm space-y-4">
            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
              {/* Date Range */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Date Range</label>
                <select
                  value={filterDateRange}
                  onChange={(e) => setFilterDateRange(e.target.value)}
                  className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                </select>
              </div>

              {/* Category */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="all">All Categories</option>
                  {availableCategories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Focus Quality */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Min Focus Quality</label>
                <select
                  value={filterFocusQuality}
                  onChange={(e) => setFilterFocusQuality(parseInt(e.target.value))}
                  className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="0">Any</option>
                  <option value="3">3+ Stars</option>
                  <option value="4">4+ Stars</option>
                  <option value="5">5 Stars</option>
                </select>
              </div>

              {/* Tag */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Tag</label>
                <select
                  value={filterTag}
                  onChange={(e) => setFilterTag(e.target.value)}
                  className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="all">All Tags</option>
                  {availableTags.map(tag => (
                    <option key={tag} value={tag}>{tag}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Clear Filters */}
            {(filterDateRange !== "all" || filterCategory !== "all" || filterFocusQuality > 0 || filterTag !== "all" || searchQuery) && (
              <Button
                variant="ghost"
                onClick={() => {
                  setFilterDateRange("all");
                  setFilterCategory("all");
                  setFilterFocusQuality(0);
                  setFilterTag("all");
                  setSearchQuery("");
                }}
                className="text-sm"
              >
                Clear All Filters
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Session Timeline */}
      <div className="space-y-4">
        {sortedSessions.length === 0 ? (
          <div className="rounded-xl border border-dashed p-12">
            <div className="flex flex-col items-center justify-center text-center space-y-3">
              <div className="rounded-full bg-muted p-3">
                <FileText className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium">No sessions yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Complete a pomodoro session to see it here
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-[27px] top-4 bottom-4 w-[2px] bg-muted" />
            
            {/* Session cards */}
            <div className="space-y-4">
              {sortedSessions.map((session, index) => (
                <div key={session.id} className="relative">
                  {/* Timeline dot */}
                  <div className="absolute left-[23px] top-6 w-[10px] h-[10px] rounded-full bg-foreground border-2 border-background" />
                  
                  {/* Session card */}
                  <div className="ml-14 rounded-xl border bg-card shadow-sm hover:shadow-md transition-all">
                    <div className="p-4">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold truncate">{session.taskName}</h3>
                            {session.pinned && (
                              <Pin className="h-4 w-4 text-primary fill-primary" />
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {formatRelativeTime(session.timestamp)}
                          </p>
                        </div>
                        
                        <button
                          onClick={() => togglePin(session.id)}
                          className="text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Pin className={`h-4 w-4 ${session.pinned ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      {/* Session Info */}
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-3">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{formatDuration(session.duration)}</span>
                        </div>
                        
                        {session.completedPomodoros > 0 && (
                          <div className="flex items-center gap-1">
                            <Zap className="h-3 w-3" />
                            <span>{session.completedPomodoros} {session.completedPomodoros === 1 ? 'session' : 'sessions'}</span>
                          </div>
                        )}

                        {session.focusQuality && (
                          <div className="flex items-center gap-2">
                            {renderFocusQuality(session.focusQuality)}
                          </div>
                        )}
                      </div>

                      {/* Tags */}
                      {session.tags && session.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">
                          {session.tags.map((tag, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border bg-muted text-xs"
                            >
                              <Tag className="h-3 w-3" />
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Notes Preview / Full */}
                      {session.notes && (
                        <div className="mb-3">
                          <div className={`text-sm ${expandedSessions.has(session.id) ? '' : 'line-clamp-2'}`}>
                            {session.notes}
                          </div>
                        </div>
                      )}

                      {/* Obstacles */}
                      {expandedSessions.has(session.id) && session.obstacles && (
                        <div className="rounded-lg bg-muted/50 p-3 mb-3">
                          <div className="flex items-start gap-2">
                            <AlertCircle className="h-4 w-4 text-destructive mt-0.5" />
                            <div className="flex-1">
                              <p className="text-sm font-medium mb-1">Obstacles</p>
                              <p className="text-sm text-muted-foreground">{session.obstacles}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex items-center justify-between pt-3 border-t">
                        <button
                          onClick={() => toggleExpanded(session.id)}
                          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {expandedSessions.has(session.id) ? 'Show less' : 'Show more'}
                        </button>
                        
                        <button
                          onClick={() => deleteSession(session.id)}
                          className="text-sm text-destructive hover:text-destructive/80 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SessionsView;
