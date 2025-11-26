// DashboardView.js
// Dashboard/Home screen - the first thing users see when they open the app (like hompage)
import React, { useState, useEffect } from "react";
import {
  Home,
  Edit2,
  CheckCircle2,
  Clock,
  Flame,
  User,
  X,
  Check,
  Target,
  Quote,
  RefreshCw
} from "lucide-react";
import { Card, CardContent } from "./components/ui/card";
import { getDailyQuote } from "./utils/quoteService";

function DashboardView({ tasks, onNavigate, onToggleComplete, onOpenEditModal }) {

  // USER PROFILE SETTINGS
  // Remember the user's name (like "Beth") so we can greet them
  const [userName, setUserName] = useState("");
  // Control whether the "edit name" popup is showing or hidden
  const [showSettingsModal, setShowSettingsModal] = useState(false);
   // Temporary storage for the name while user is typing (before they click "Save")
  const [tempName, setTempName] = useState("");
  
  // DAILY STATISTICS
  // Keep track of today's accomplishments (how many pomodoros done, tasks completed)
  const [dailyStats, setDailyStats] = useState({
    date: new Date().toISOString().split("T")[0], // Today's date in YYYY-MM-DD format
    pomodoros: 0, // How many 25-minute sessions completed today
    tasksCompleted: 0 // How many tasks finished today
  });

  // Keep track of how many days in a row you've used the app
  const [streak, setStreak] = useState(1);
  
  // MOTIVATIONAL QUOTES
  // Store today's inspirational quote (changes daily)
  const [dailyQuote, setDailyQuote] = useState(null);
  // Remember if we're still loading the quote from the internet
  const [quoteLoading, setQuoteLoading] = useState(true);
  
  // DAILY GOAL SETTINGS
  // Daily goal state - editable - default is 8
  const [dailyGoal, setDailyGoal] = useState(8);
  // Control whether the "edit goal" popup is showing or hidden
  const [showGoalModal, setShowGoalModal] = useState(false);
  // Temporary storage for the goal while user is typing (before they click "Save")
  const [tempGoal, setTempGoal] = useState(8);
  
  // WHEN THE PAGE FIRST LOADS
  // This runs once when you open the dashboard - it loads all saved data
  useEffect(() => {
    loadUserData(); // Get name from storage
    loadDailyStats(); // Get today's stats
    updateStreak(); // Calculate your streak
    loadDailyQuote(); // Fetch today's motivational quote
    loadDailyGoal(); // Get daily goal
  }, []); // remember: he empty [] (array) means - only run this once when page loads
  
  // WHEN TASKS CHANGE
  // Every time user completes a task or add a new one, recalculate todays stats
  useEffect(() => {
    calculateTodayStats();
  }, [tasks]); // This runs whenever the tasks list changes
  
  // LOAD USER'S NAME
  // Load user name from localStorage -  check browser storage for the user's saved name
  const loadUserData = () => {
    // Look in the browser's storage cabinet for "timebox-username"
    const savedName = localStorage.getItem("timebox-username");
    if (savedName) {
      setUserName(savedName); // Found it! Use this name for the greeting (e.g. Hello, Beth)
    }
  };
  
  // LOAD DAILY GOAL
  // Load daily goal from localStorage - check browser storage for the user's daily pomodoro goal
  const loadDailyGoal = () => {
    const savedGoal = localStorage.getItem("timebox-daily-goal");
    if (savedGoal) {
      setDailyGoal(parseInt(savedGoal)); // Convert text to number and use it
    }
  };
  
  // LOAD TODAY'S STATS
  // Load daily stats from localStorage
  // Check if we have stats saved, and if they're from today or an old day
  const loadDailyStats = () => {
    const savedStats = localStorage.getItem("timebox-daily-stats");
    if (savedStats) {
      const stats = JSON.parse(savedStats); // Convert saved text back to JavaScript object
      const today = new Date().toISOString().split("T")[0]; // Get today's date
      
      // If it's a new day, reset the counts - if the saved stats are from a previous day, reset everything to zero
      if (stats.date !== today) {
        const newStats = {
          date: today,
          pomodoros: 0, // new day = fresh start... 
          tasksCompleted: 0
        };
        setDailyStats(newStats);
        localStorage.setItem("timebox-daily-stats", JSON.stringify(newStats));
      } else {
        // Stats are from today, so keep them
        setDailyStats(stats);
      }
    }
  };
  
  // CALCULATE TODAY'S PROGRESS
  // Calculate today's stats from tasks
  const calculateTodayStats = () => {
    const today = new Date().toISOString().split("T")[0];
    
    // Count tasks completed today - count how many tasks have been marked as "done"
    const tasksCompletedToday = tasks.filter(task => {
      if (!task.completed) return false; // Skip tasks that aren't finished
      // Check if task was completed today (if we had completion timestamp)
      // For now, count all completed tasks
      return task.completed;
    }).length;
    
    // Add up ALL the completed pomodoros from ALL tasks
    // E.g.: Task 1 has 3 done, Task 2 has 2 done = 5 total
    const totalPomodoros = tasks.reduce((sum, task) => sum + task.completedPomodoros, 0);
    
    // Update localStorage
    // Save these new numbers to browser storage and to our state
    const newStats = {
      date: today,
      pomodoros: totalPomodoros,
      tasksCompleted: tasksCompletedToday
    };
    setDailyStats(newStats);
    localStorage.setItem("timebox-daily-stats", JSON.stringify(newStats));
  };
  
  // CALCULATE STREAK - figure out how many days in a row user used the app
  // Update streak calculation
  const updateStreak = () => {
    const savedStreak = localStorage.getItem("timebox-streak"); // User's current streak
    const lastUsedDate = localStorage.getItem("timebox-last-used"); // Last day user opened the app
    const today = new Date().toISOString().split("T")[0]; // Today's date
    
    // If this is user first time opening the app today
    if (!lastUsedDate || lastUsedDate !== today) {
      // If they've used the app before...
      if (lastUsedDate) {
        // Calculate what "yesterday" was
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];
        
        // Did user use the app yesterday?
        if (lastUsedDate === yesterdayStr) {
          // Used yesterday, increment streak (add 1)
          const newStreak = savedStreak ? parseInt(savedStreak) + 1 : 2;
          setStreak(newStreak);
          localStorage.setItem("timebox-streak", newStreak.toString());
        } else {
          // Streak broken, reset to 1 - didn't use app... 
          setStreak(1);
          localStorage.setItem("timebox-streak", "1");
        }
      } else {
        // First time ever using the app - start streak at 1
        setStreak(1);
        localStorage.setItem("timebox-streak", "1");
      }
      // Remember that user opened the app today
      localStorage.setItem("timebox-last-used", today);
    } else if (savedStreak) {
      // They already opened the app today, just use their existing streak (e.g. opened 5 days = 5 day streak)
      setStreak(parseInt(savedStreak));
    }
  };
  
  // LOAD DAILY QUOTE
  // Fetch a motivational quote from the internet
  const loadDailyQuote = async () => {
    setQuoteLoading(true); // Show loading spinner
    try {
      const quote = await getDailyQuote(); // Ask the quote service for a quote
      setDailyQuote(quote); // Got it - save the quote
    } catch (error) {
      // Something went wrong (maybe no internet?)
      console.error("Error loading quote:", error); 
      // Set fallback quote on error - use a backup quote so the page doesn't look broken
      setDailyQuote({
        content: "The secret of getting ahead is getting started.",
        author: "Mark Twain"
      });
    } finally {
      setQuoteLoading(false); // Hide loading spinner
    }
  };
  
  // REFRESH QUOTE MANUALLY
  // Force fetch a new quote from the API
  const refreshQuote = async () => {
    // Clear the cached quote first
    localStorage.removeItem('timebox-daily-quote');
    // Then fetch a fresh one
    await loadDailyQuote();
  };
  
  // OPEN NAME EDITOR
  // Open settings modal
  // When user clicks the edit button, show the popup to change their name
  const openSettings = () => {
    setTempName(userName); // Pre-fill the input with their current name
    setShowSettingsModal(true); // Show the popup
  };
  
  // SAVE NEW NAME
  // Save user name - when user clicks "Save" in the name editor popup
  const saveUserName = () => {
    setUserName(tempName); // Update the displayed name
    localStorage.setItem("timebox-username", tempName); // Save to browser storage
    setShowSettingsModal(false); // Close the popup
  };
  
  // OPEN GOAL EDITORS
  // Open goal modal - when user clicks the edit button next to their goal, show the popup
  const openGoalModal = () => {
    setTempGoal(dailyGoal); // Pre-fill the input with their current goal
    setShowGoalModal(true); // Show the popup
  };
  
  // SAVE NEW GOAL
  // Save daily goal - when user clicks "Save" in the goal editor popup
  const saveDailyGoal = () => {
    if (tempGoal > 0) { // Make sure goal is at least 1 (can't have goal of 0)
      setDailyGoal(tempGoal); // Update the displayed goal
      localStorage.setItem("timebox-daily-goal", tempGoal.toString()); // Save to browser storage
      setShowGoalModal(false); // Close the popup
    }
  };
  
  // FORMAT TODAY'S DATE
  // Get current date formatted nicely - turn "2025-11-22" into "Friday, November 22, 2025"
  const getFormattedDate = () => {
    const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
    return new Date().toLocaleDateString("en-US", options);
  };
  
  // CALCULATE PROGRESS RING
  // Calculate progress percentage for ring - figure out how much of the circular progress ring should be filled
  // Example: If goal is 8 and user has done done 4, that's 50% so half the ring fills
  const progressPercentage = Math.min((dailyStats.pomodoros / dailyGoal) * 100, 100);
  
  // Calculate ring stroke offset for SVG - calculate how much of the circle's edge to draw
  const radius = 70; // Size of the circle
  const circumference = 2 * Math.PI * radius; // Total length around the circle
  const strokeOffset = circumference - (progressPercentage / 100) * circumference; // How much to "cut away"

  return (
    <div className="space-y-8">
      {/* Header with greeting and settings */}
      {/* Shows "Hello, [Name]!" greeting and the edit button */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          {/* Little home icon with colored background */}
          <div className="rounded-lg bg-primary/10 p-2">
            <Home className="h-6 w-6 text-primary" />
          </div>
          <div>
            {/* Personalised greeting - "Hello, Beth!" or just "Hello!" if no name saved */}
            <h2 className="text-3xl font-bold tracking-tight">
              {userName ? `Hello, ${userName}!` : "Hello!"}
            </h2>
            {/* Show today's date - "Friday, November 22, 2025" */}
            <p className="text-sm text-muted-foreground mt-1">
              {getFormattedDate()}
            </p>
          </div>
        </div>
        
        {/* Edit button (pencil icon) - click to change your name */}
        <button
          onClick={openSettings}
          className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all hover:bg-accent h-10 w-10"
          title="Edit profile"
        >
          <Edit2 className="h-5 w-5" />
        </button>
      </div>
      
      {/* Daily Inspirational Quote */}
      {/* MOTIVATIONAL QUOTE CARD - shows a new inspirational quote every day */}
      <Card className="border-muted/50 bg-gradient-to-br from-background to-muted/20">
        <CardContent className="p-6">
          {quoteLoading ? (
            <div className="flex items-center justify-center py-4">
              <div className="flex items-center gap-3 text-muted-foreground">
                 {/* Spinning loading circle */}
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                <span className="text-sm">Loading inspirational quote...</span>
              </div>
            </div>
          ) : dailyQuote ? (
            /* Once quote is loaded, show it nicely formatted */
            <div className="flex gap-4">
              {/* Decorative quote mark icon */}
              <div className="flex-shrink-0">
                <Quote className="h-8 w-8 text-primary/40" />
              </div>
              <div className="flex-1 space-y-2">
                {/* The actual quote text in italic */}
                <p className="text-lg md:text-xl italic leading-relaxed text-foreground/90">
                  "{dailyQuote.content}"
                </p>
                <p className="text-sm text-muted-foreground">
                  — {dailyQuote.author}
                </p>
              </div>
              {/* Refresh button to get a new quote */}
              <div className="flex-shrink-0">
                <button
                  onClick={refreshQuote}
                  disabled={quoteLoading}
                  className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all hover:bg-accent h-8 w-8 text-muted-foreground hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Get a new quote"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
      
      {/* Progress Ring and Stats Row */}
      {/* STATS CARDS ROW - shows 4 cards: Progress Ring, Tasks Completed, Pomodoros Today, Streak */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Large Progress Ring */}
         {/* This is the circular progress indicator showing daily goal */}
        <Card className="md:col-span-2 lg:col-span-1">
          <CardContent className="p-6 flex flex-col items-center justify-center">
            <div className="relative" style={{ width: "180px", height: "180px" }}>
              {/* SVG circle that fills up as you complete pomodoros */}
              <svg className="transform -rotate-90" width="180" height="180">
                {/* Background circle - Grey background circle (shows the track) */}
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  stroke="#e5e7eb"
                  strokeWidth="12"
                  fill="transparent"
                />
                {/* Progress circle */}
                {/* Coloured progress circle (fills up based on progress) */}
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  stroke="hsl(var(--primary))"
                  strokeWidth="12"
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  strokeLinecap="round"
                  style={{
                    transition: "stroke-dashoffset 0.5s ease" // Smooth animation when it fills
                  }}
                />
              </svg>
              {/* Center text in the ring */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                {/* Big number showing pomodoros completed today */}
                <span className="text-5xl font-bold tabular-nums">
                  {dailyStats.pomodoros}
                </span>
                <span className="text-sm text-muted-foreground mt-1">Today</span>
                <div className="flex items-center gap-1">
                  <span className="text-xs text-muted-foreground">/ {dailyGoal} goal</span>
                  {/* Little pencil button to change user's pomodoroo goal */}
                  <button
                    onClick={openGoalModal}
                    className="inline-flex items-center justify-center rounded text-sm font-medium transition-all hover:bg-accent h-5 w-5 text-muted-foreground hover:text-primary"
                    title="Edit daily goal"
                  >
                    <Edit2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Stats Cards */}
        {/* TASKS COMPLETED CARD - shows how many tasks you've checked off today*/}
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
            {/* Checkmark icon with coloured background */}
            <div className="rounded-lg bg-primary/10 p-3">
              <CheckCircle2 className="h-6 w-6 text-primary" />
            </div>
            {/* Big number showing completed tasks */}
            <p className="text-3xl font-bold tabular-nums">{dailyStats.tasksCompleted}</p>
            <p className="text-sm text-muted-foreground">Tasks Completed</p>
          </CardContent>
        </Card>
        
        {/* POMODOROS TODAY CARD - shows total pomodoros done today (same as the ring, but as a card) */}
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
            {/* Clock icon with colored background */}
            <div className="rounded-lg bg-primary/10 p-3">
              <Clock className="h-6 w-6 text-primary" />
            </div>
            {/* Big number showing pomodoros */}
            <p className="text-3xl font-bold tabular-nums">{dailyStats.pomodoros}</p>
            <p className="text-sm text-muted-foreground">Pomodoros Today</p>
          </CardContent>
        </Card>
        
        {/* STREAK CARD */}
        {/* Shows how many days in a row you've/user has used the app */}
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
            {/* Fire icon with coloured background */}
            <div className="rounded-lg bg-primary/10 p-3">
              <Flame className="h-6 w-6 text-primary" />
            </div>
            {/* Big number showing streak */}
            <p className="text-3xl font-bold tabular-nums">{streak}</p>
            <p className="text-sm text-muted-foreground">Day Streak</p>
          </CardContent>
        </Card>
      </div>
      
      {/* NAME EDITOR POPUP */}
      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          {/* The actual popup box */}
          <div className="rounded-xl border bg-card shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-200">
            <div className="p-6 space-y-6">
              {/* Top part of popup with title and close button */}
              {/* Modal Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {/* User icon */}
                  <div className="rounded-lg bg-primary/10 p-2">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Edit Profile</h3>
                    <p className="text-sm text-muted-foreground">Personalise your dashboard</p>
                  </div>
                </div>
                {/* X button to close popup */}
                <button 
                  onClick={() => setShowSettingsModal(false)}
                  className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all hover:bg-accent h-9 w-9 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Name Input - text input box for typing your name */}
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none">
                  Your Name
                </label>
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)} // Update tempName as you type
                  onKeyPress={(e) => e.key === 'Enter' && saveUserName()} // Press Enter to save quickly
                  placeholder="Enter your name..."
                  className="flex h-11 w-full rounded-lg border border-input bg-background px-4 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all"
                  autoFocus // Automatically select this box when popup opens
                />
              </div>

              {/* Modal Footer */}
              {/* Bottom buttons: Cancel and Save */}
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowSettingsModal(false)}
                  className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-11 px-8 flex-1"
                >
                  Cancel
                </button>
                <button 
                  onClick={saveUserName}
                  className="inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8 flex-1 hover:shadow-lg active:scale-98"
                >
                  <Check className="h-4 w-4" />
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* GOAL EDITOR POPUP - this popup only shows when you click the edit button next to your goal */}
      {/* Daily Goal Modal */}
      {showGoalModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="rounded-xl border bg-card shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-200">
            <div className="p-6 space-y-6">
              {/* Modal Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <Target className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Edit Daily Goal</h3>
                    <p className="text-sm text-muted-foreground">Set your daily pomodoro target</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowGoalModal(false)}
                  className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all hover:bg-accent h-9 w-9 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Number input box for typing your goal */}
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none">
                  Daily Pomodoros Goal
                </label>
                <input
                  type="number"
                  value={tempGoal}
                  onChange={(e) => setTempGoal(Math.max(1, parseInt(e.target.value) || 1))} // Must be at least 1
                  onKeyPress={(e) => e.key === "Enter" && saveDailyGoal()}
                  min="1"
                  className="flex h-11 w-full rounded-lg border border-input bg-background px-4 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all"
                  autoFocus // Automatically select this box when popup opens
                />
              </div>

              {/* Bottom buttons: Cancel and Save */}
              {/* Modal Footer */}
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowGoalModal(false)}
                  className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-11 px-8 flex-1"
                >
                  Cancel
                </button>
                <button 
                  onClick={saveDailyGoal}
                  className="inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8 flex-1 hover:shadow-lg active:scale-98"
                >
                  <Check className="h-4 w-4" />
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardView;
