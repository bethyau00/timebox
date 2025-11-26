// App.js - main control centre for whole app
// this file manages everything: tasks, timer, navigation, and all the app's features

// Import React and its special tools for managing the app's memory and side effects
import React, { useState, useEffect, useRef } from "react"; // import React tools that will be needed

// Import the different pages/views of TimeBox app
import DashboardView from "./DashboardView"; // The home screen with daily overview - dashboard
import InsightsView from "./InsightsView"; // The analytics and charts page
import SessionsView from "./SessionsView"; // The history of completed work sessions
// Note (above): these are the ones we need to IMPORT! into app.js (so timer and all tasks we don't need to)

// Import popup windows (modals) that appear over the main content
import SessionCompletionModal from "./components/SessionCompletionModal"; // Popup after finishing a pomodoro (i.e. the think where you're giving feedback)
import SettingsModal from "./components/SettingsModal"; // Popup for app settings

// Import utility services (utils) (i.e. helper tools that do specific jobs)
import soundEffects from "./utils/soundEffects"; // Plays sounds when tasks complete
import confetti from "./utils/confetti"; // Creates celebration animation
import notificationService from "./utils/notificationService"; // Manages browser notifications

// Import all the icons to use throughout the app
// These come from the lucide-react icon library
import { 
  Clock, // Clock icon for time-related things
  Plus, // Plus sign for adding things
  Minus, // Minus sign for subtracting
  Play, // Play button... 
  Pause, // You get the gist (pause button)
  RotateCcw, // Circular arrow for reset
  Check, // Tick mark for completing things
  Trash2, // Rubbish bin for deleting
  ClipboardList, // Clipboard for tasks list
  Timer,
  FileText, // Document icon
  BarChart3, // Bar chart for analytics
  Coffee, // Coffee cup for breaks
  Zap, // Lightning bolt for energy/focus
  Tag, // Label tag for categories
  X, // X for closing things
  Calendar, 
  AlertCircle, // Alert symbol for priorities
  Edit2, // Pencil for editing
  BookTemplate, // Book for templates
  Save, // Floppy disk for saving
  Library,
  Home,
  Settings as SettingsIcon, // Gear icon (renamed to avoid confusion)
  Sun, // Sun for light mode
  Moon, // Moon for dark mode
  Eye // Eye for accesibility
} from "lucide-react"; // Import professional icons

// This is the main app (function) - everything starts here
function App() {
  // STATE VARIABLES - The app's memory - 
  // they remember information and update the screen when they change

  // Navigation state - remembers which page the user is viewing
  const [activeTab, setActiveTab] = useState("dashboard"); // Start on dashboard

  // Task state - stores the complete list of all tasks
  const [tasks, setTasks] = useState([]); // Empty list to start
  
  // Modal visibility states - control which popups are open
  const [showSettingsModal, setShowSettingsModal] = useState(false); // Settings popup closed by default
  
  // Accessibility state - remember user's accessibility preferences
  const [showAccessibilityMenu, setShowAccessibilityMenu] = useState(false); // Accessibility dropdown closed
  const [largeText, setLargeText] = useState(false); // Normal text size by default
  const [highContrast, setHighContrast] = useState(false); // Normal contrast by default
  
  // Theme state - remembers if user prefers dark or light mode
  const [theme, setTheme] = useState("dark"); // Dark mode by default
  
  // New task input states - remember what the user is typing when creating a task
  const [newTask, setNewTask] = useState(""); // Empty text box
  const [estimatedPomodoros, setEstimatedPomodoros] = useState(1); // Default to 1 pomodoro
  
  // Category states - manage task categories
  const [categories, setCategories] = useState([]); // List of available categories
  const [selectedCategory, setSelectedCategory] = useState(""); // Currently chosen category
  const [isAddingCategory, setIsAddingCategory] = useState(false); // Not adding custom category yet
  const [newCategory, setNewCategory] = useState(""); // Text for new category name
  const [categoryAverage, setCategoryAverage] = useState(null); // Average time for selected category
  
  // Task detail states - additional information for tasks
  const [dueDate, setDueDate] = useState(""); // No due date set initially
  const [priority, setPriority] = useState(""); // No priority set initially

  // Timer states - control the Pomodoro timer
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes = 1500 seconds
  const [isRunning, setIsRunning] = useState(false); // Timer not running initially
  const [isBreak, setIsBreak] = useState(false); // Not on break, in work mode
  const [breakDuration, setBreakDuration] = useState(5); // Default to 5-minute breaks
  const [selectedTaskId, setSelectedTaskId] = useState(null); // No task selected initially

  // Alert states - control warning popups
  const [showSplitTaskAlert, setShowSplitTaskAlert] = useState(false); // Don't show task breakdown suggestion

  // Edit task states - manage the edit task popup
  const [editingTask, setEditingTask] = useState(null); // Not editing anything initially
  const [editFormData, setEditFormData] = useState({ 
    // Default values for edit form
    title: "",
    estimatedPomodoros: 1,
    dueDate: "",
    priority: "medium",
    category: "",
    notes: ""
  });

  // Session tracking states - track work session details
  const [showSessionModal, setShowSessionModal] = useState(false); // Session modal closed
  const [sessionStartTime, setSessionStartTime] = useState(null); // No session started
  const [currentSessionData, setCurrentSessionData] = useState(null); // No session data

  // Template states - manage task templates for quick creation
  const [templates, setTemplates] = useState([]); // List of saved templates
  const [showTemplateLibrary, setShowTemplateLibrary] = useState(false); // Library closed
  const [showSaveTemplateModal, setShowSaveTemplateModal] = useState(false); // Save modal closed
  const [templateName, setTemplateName] = useState(""); // No template name entered

  // INITIAL SETUP - runs once when app first loads
  useEffect(() => {
    // Ask the user if we can show notifications (ask for permission)
    notificationService.requestPermission();
    
    // Load theme from localStorage
    const savedTheme = localStorage.getItem("timebox-theme") || "dark"; // Use dark if nothing saved
    setTheme(savedTheme); // Remember the theme
    applyTheme(savedTheme); // Actually apply it to the page
    
    // Load accessibility settings
    const savedLargeText = localStorage.getItem("timebox-large-text"); 
    if (savedLargeText === "true") { // If user had large text enabled
      setLargeText(true); // Remember it
      document.documentElement.classList.add("accessibility-large-text"); // Apply it
    }

    const savedHighContrast = localStorage.getItem("timebox-high-contrast"); 
    if (savedHighContrast === "true") { // If user had high contrast enabled
      setHighContrast(true);
      document.documentElement.classList.add("accessibility-high-contrast"); // Apply it
    }
  }, []); // the empty brackets (array) mean - only do this once when the app starts

  // THEME FUNCTIONS - Control dark/light mode 
  // Function to apply a theme to the entire page
  const applyTheme = (newTheme) => {
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark"); // Add "dark" class to HTML element
    } else {
      document.documentElement.classList.remove("dark"); // Remove "dark" class for light mode
    }
  };
  
  // Function to switch between dark and light mode
  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark"; // Switch to opposite
    setTheme(newTheme); // Remember the new theme
    localStorage.setItem("timebox-theme", newTheme); // Save it for next time
    applyTheme(newTheme); // Apply it to the page
  };
  
  // ACCESSIBILITY FUNCTIONS - Control text size and contrast
  // Function to toggle larger text on/off
  const toggleLargeText = () => { 
    const newValue = !largeText; // Switch to opposite
    setLargeText(newValue); // Remember new value
    
    if (newValue) { // If turning on
      document.documentElement.classList.add("accessibility-large-text"); // Add CSS class
    } else { // If turning off
      document.documentElement.classList.remove("accessibility-large-text"); // Remove CSS class
    }
    
    localStorage.setItem("timebox-large-text", JSON.stringify(newValue)); // Save for next time
  };

  // Toggle high contrast
  // Function to toggle high contrast on/off
  const toggleHighContrast = () => { 
    const newValue = !highContrast; // Switch to opposite
    setHighContrast(newValue); // remember new value
    

    if (newValue) { // If turning on
      document.documentElement.classList.add("accessibility-high-contrast"); // Add css class 
    } else { // If turning off
      document.documentElement.classList.remove("accessibility-high-contrast"); // Remove css class
    }
    
    localStorage.setItem("timebox-high-contrast", JSON.stringify(newValue)); // Save for next time
  };
  
  // LOAD SAVED DATA - Get tasks and categories from storage
  // Load tasks and categories from localStorage when the app starts
  useEffect(() => {
    const savedTasks = localStorage.getItem("tasks"); // Look for tasks in the browser's storage cabinet
    if (savedTasks) { // If some saved tasks are found... 

      // Convert them from storage format to JavaScript objects
      const parsedTasks = JSON.parse(savedTasks); // Convert from text to objects
      
      // Migrate existing tasks - ensure dueDate and priority properties exist (can be null) - old tasks have the new properities
       // This ensures tasks created before these features still work
      const migratedTasks = parsedTasks.map(task => ({
        ...task, // Keep all existing properties
        dueDate: task.hasOwnProperty("dueDate") ? task.dueDate : null, // Add dueDate if missing
        priority: task.hasOwnProperty("priority") ? task.priority : null // Add priority if missing
      }));
      
      setTasks(migratedTasks); // Put tasks into app memory
    }
    
    // Load saved categories - try to load categories from browser storage
    const savedCategories = localStorage.getItem("categories"); 
    if (savedCategories) { // If we found saved categories
      setCategories(JSON.parse(savedCategories)); // Convert and use them
    } else { // If no saved categories exist
      // Set default categories if none exist (create default categories)
      const defaultCategories = ["Essay", "Programming", "Studying", "Lab Report"]; // default categries
      setCategories(defaultCategories); // Use them
      localStorage.setItem("categories", JSON.stringify(defaultCategories)); // Save them
    }
    
     // Try to load templates from browser storage - load saved templates (the 'templates')
    const savedTemplates = localStorage.getItem("taskTemplates"); 
    if (savedTemplates) { // If we found saved templates
      setTemplates(JSON.parse(savedTemplates)); // Convert and use them
    }
  }, []); // Empty array = run only once when app starts
  
   // AUTO-SAVE DATA - Save to storage whenever data changes
  // Whenever the task list changes, save it to browser storage

  // Save tasks to localStorage whenever they change
  useEffect(() => {
    // Convert tasks to storage format and save them
    localStorage.setItem("tasks", JSON.stringify(tasks)); // Convert to text and save
  }, [tasks]); // Run this whenever the tasks list changes
  
  // Save categories to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("categories", JSON.stringify(categories)); // Convert to text and save
  }, [categories]); // Run whenever categories list changes
  
  // Save templates to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("taskTemplates", JSON.stringify(templates));
  }, [templates]);
  
  // ACCESSIBILITY MENU - Close when clicking outside
  // Close accessibility dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => { // If menu is open AND click was outside the menu
      // Close dropdown if clicking outside
      if (showAccessibilityMenu && !e.target.closest(".accessibility-menu-wrapper")) {
        setShowAccessibilityMenu(false); // Close it
      }
    };
    
    document.addEventListener("mousedown", handleClickOutside); // Listen for clicks
    return () => document.removeEventListener("mousedown", handleClickOutside); // Clean up when done
  }, [showAccessibilityMenu]); // Run when menu state changes
  
  // CATEGORY AVERAGE - Calculate historical data
  // Calculate average pomodoros when category is selected
  useEffect(() => {
    if (selectedCategory && selectedCategory !== "add-new") { // If a real category is selected
      // Find all completed tasks in this category
      const completedTasksInCategory = tasks.filter(
        task => task.category === selectedCategory && task.completed
      );
      
      if (completedTasksInCategory.length > 0) { // If we have history
        // Calculate average completed pomodoros - add up all the completed pomodoros
        const total = completedTasksInCategory.reduce(
          (sum, task) => sum + task.completedPomodoros, 
          0
        );
        // Calculate average and round to 1 decimal place
        const average = (total / completedTasksInCategory.length).toFixed(1);
        setCategoryAverage(average); // Remember it
      } else { // No history for this category
        setCategoryAverage(null); // Clear average
      }
    } else { // No category selected
      setCategoryAverage(null);
    }
  }, [selectedCategory, tasks]); // Run when category selection or tasks change


  // TIMER COUNTDOWN - main timer logic
  // Timer functionality - handles timer functionality
  useEffect(() => { 
    let interval = null; // Variable to store the countdown interval

    // If the timer should be running
    if (isRunning) {
      // Start a countdown that ticks every second
      interval = setInterval(() => {
        // Update the time left
        setTimeLeft(prevTime => {
          // If time has run out
          if (prevTime <= 1) {
            // Stop the countdown
            clearInterval(interval);

            // Play completion sound - if sound enabled 
            const settings = notificationService.getSettings(); 
            if (settings.soundEnabled) {
              soundEffects.playCompletionSound(); // Play "ding" sound
            }
            
            // Trigger haptic feedback on mobile(make phone vibrate if supported (mobile devices))
            if (navigator.vibrate) {
              navigator.vibrate([200, 100, 200]); // Vibrate pattern: 200ms, pause 100ms, 200ms
            }
            
            // If work session finished, update task progress
            if (!isBreak && selectedTaskId) {
              const task = tasks.find(t => t.id === selectedTaskId); // Find the task
              
              // Stop check-in reminders
              notificationService.stopCheckInReminders();
              
              // Send pomodoro complete notification
              notificationService.notifyPomodoroComplete();
              
              // Add a (1) completed pomodoro to the selected task
              setTasks(prevTasks => 
                // If this is the current task
                prevTasks.map(task => {
                  if (task.id === selectedTaskId) {
                    const newCompletedCount = task.completedPomodoros + 1;
                    // Check if task should be auto-completed
                    const shouldComplete = newCompletedCount >= task.estimatedPomodoros;
                    
                    return {
                      ...task,
                      completedPomodoros: newCompletedCount,
                      // Auto-complete task if all pomodoros are done
                      completed: shouldComplete ? true : task.completed,
                      // Add completion timestamp if completing
                      completedAt: shouldComplete ? new Date().toISOString() : task.completedAt
                    };
                  }
                  // Otherwise don't change it
                  return task;
                })
              );

              // Calculate session duration - calculate how long the session was... 
              const sessionDuration = sessionStartTime 
              ? Math.floor((Date.now() - sessionStartTime) / 1000) // Actual duration
              : 1500; // Default to 25 minutes if no start time
              
              // Show session completion modal
              setCurrentSessionData({
                taskId: selectedTaskId,
                taskName: task.title,
                category: task.category,
                duration: sessionDuration,
                estimatedDuration: 1500, // 25 minutes (1500 seconds)
                completedPomodoros: 1
              });
              setShowSessionModal(true);
              
              // Switch to break mode
              setIsBreak(true);
              // Pause the timer
              setIsRunning(false); // Pause timer (user must manually start break)

              // Set the timer to selected break duration
              return breakDuration * 60; // Use selected break duration (5 or 15 minutes)
            } else { // If a break just finished
              // Send notification that break is over
              notificationService.notifyBreakComplete(breakDuration);
              
              // Go back/switch to work mode
              setIsBreak(false); 
              // Pause the timer
              setIsRunning(false); 
              return 25 * 60; // Back to 25 minutes
            }
          }
          //if time hasn't run out yet, just subtract 1 second
          return prevTime - 1;
        });
      }, 1000); // Run every 1000 milliseconds (1 second)
    } else { // If timer is paused
      // If timer shuld not be running make sure it's stopped
      clearInterval(interval); // Stop the countdown
    }
    // Cleanup function - runs when component unmounts or effect re-runs
    return () => clearInterval(interval);
  }, [isRunning, isBreak, selectedTaskId, tasks, sessionStartTime, breakDuration]); // Re-run this effect when these values change
  
  // TASK MANAGEMENT FUNCTIONS
  // Function to add a new task to the list
  const addTask = () => {
    // If the task name is empty, don't add anything
    if (newTask.trim() === "") return;
    
    // Create a new task object with all needed properties
    const task = {
      id: Date.now(), // Generate a unique ID based on current time
      title: newTask, // Use the text from our input box
      estimatedPomodoros: estimatedPomodoros, // Use the number from the counter
      completedPomodoros: 0, // Start with zero completed pomodoros
      completed: false, // Task starts as not completed
      createdAt: new Date(), // Save when task was created
      notes: "", // Starts with an empty note - users can add reflections later
      category: selectedCategory || null, // Add category to task (null if empty)
      dueDate: dueDate || null, // Add due date to task (null if empty)
      priority: priority || null // Add priority to task (null if empty)
    };
    
    // Add this new task to the tasks list
    setTasks([...tasks, task]);
    setNewTask(""); // Clear the input box
    setEstimatedPomodoros(1); // Reset estimated pomodoros counter to 1
    setSelectedCategory(""); // Reset category selection
    setCategoryAverage(null); // Clear category average
    setDueDate(""); // Reset due date to empty
    setPriority(""); // Reset priority to empty
  };
  
  // Function to add a new custom category
  const addCategory = () => {
    if (newCategory.trim() === "") return; // Don't add empty categories
    
    // Add the new category to the list
    setCategories([...categories, newCategory.trim()]); // Add to list
    setSelectedCategory(newCategory.trim()); // Select it
    setNewCategory(""); // Clear input
    setIsAddingCategory(false); // Close add mode
  };
  
  // TEMPLATE FUNCTIONS - Save and load task templates

  // Function to save current settings as a template
  const saveAsTemplate = () => {
    if (templateName.trim() === "") return; // Don't save without a name
    
    // Create template object
    const template = {
      id: Date.now(), // Unique ID
      name: templateName.trim(), // Template name
      estimatedPomodoros: estimatedPomodoros, // Save pomodoro estimate
      priority: priority, // Save priority
      category: selectedCategory || "", // Save category
      createdAt: new Date().toISOString() // Save creation time
    };
    
    setTemplates([...templates, template]); // Add to templates list
    setTemplateName(""); // Clear name input
    setShowSaveTemplateModal(false); // Close popup
    
    // Show success feedback
    alert(`Template "${template.name}" saved successfully!`); // Confirm to user
  };
  
  // Function to apply a template (load its settings)
  const applyTemplate = (template) => {
    setEstimatedPomodoros(template.estimatedPomodoros); // Load pomodoro count
    setPriority(template.priority); // Load priority
    setSelectedCategory(template.category); // Load category
    setShowTemplateLibrary(false); // Close template library
  };
  
  // Function to delete a template
  const deleteTemplate = (id) => {
    if (window.confirm("Delete this template?")) { // Confirm deletion
      setTemplates(templates.filter(t => t.id !== id)); // Remove from list
    }
  };
  
  // TASK COMPLETION FUNCTIONS

  // Function to mark a task as complete or incomplete
  const toggleComplete = (id, event) => {
    const task = tasks.find(t => t.id === id); // Find the task
    
    // If marking as complete (not already completed)
    if (!task.completed) { 
      // Play success sound
      soundEffects.playTaskCompleteSound();
      
      // Trigger confetti from the checkbox element
      confetti.celebrate(event.currentTarget); // Show confetti animation
      
      // Haptic feedback on mobile
      if (navigator.vibrate) {
        navigator.vibrate(100); // Short buzz
      }
    }
    
    // Update the task list
    setTasks(
      // If this is the task we're toggling
      tasks.map(task => 
        task.id === id 
          ? { 
              ...task, 
              completed: !task.completed,
              // Add or remove completion timestamp
              completedAt: !task.completed ? new Date().toISOString() : null
            } 
          : task
      )
    );
  };
  
  // Delete a task
  // Function to remove a task from our list
  const deleteTask = (id) => {
    // Filter out the task with this ID, keeping all others
    setTasks(tasks.filter(task => task.id !== id));
  };
  
  // EDIT TASK FUNCTIONS
  // Open edit modal with task data
  const openEditModal = (task) => {
    setEditingTask(task);
    setEditFormData({
      title: task.title,
      estimatedPomodoros: task.estimatedPomodoros,
      dueDate: task.dueDate || new Date().toISOString().split("T")[0], // Use today if no date
      priority: task.priority || "medium",
      category: task.category || "",
      notes: task.notes || ""
    });
  };
  
  // Function to close edit modal
  const closeEditModal = () => { 
    setEditingTask(null); // Stop editing
    // Reset form to defaults
    setEditFormData({
      title: "",
      estimatedPomodoros: 1,
      dueDate: "",
      priority: "medium",
      category: "",
      notes: ""
    });
  };
  
  // Function to save edited task
  // Update task with edited data
  const updateTask = () => {
    if (editFormData.title.trim() === "") return; // Don't save empty title
    
    // Update the task with new values
    setTasks(tasks.map(task => 
      task.id === editingTask.id
        ? {
            ...task,
            title: editFormData.title,
            estimatedPomodoros: editFormData.estimatedPomodoros,
            dueDate: editFormData.dueDate,
            priority: editFormData.priority,
            category: editFormData.category,
            notes: editFormData.notes
          }
        : task
    ));
    
    closeEditModal(); // Close the popup
  };
  
  // TIMER CONTROL FUNCTIONS
  // Format time as MM:SS
  // Function to convert seconds into a nice time display
  const formatTime = (seconds) => {
    // Calculate whole minutes
    const mins = Math.floor(seconds / 60);
    // Format as "00:00" with leading zeros
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };
  
  // Start the timer
  // Function to start the timer countdown
  const startTimer = () => {
    // Only start if a task is selected
    if (selectedTaskId) {
      const task = tasks.find(t => t.id === selectedTaskId);
      
      // Record session start time
      setSessionStartTime(Date.now());
      // Begin the countdown
      setIsRunning(true);
      
      // Start check-in reminders for work sessions (not breaks)
      if (!isBreak && task) {
        notificationService.startCheckInReminders(
          task.title,
          () => {
            // User confirmed they're still working
            console.log("User confirmed still working on:", task.title);
          },
          () => {
            // User indicated they got distracted
            console.log("User got distracted from:", task.title);
            pauseTimer();
          }
        );
      }
    } else {
      // Tell the user to select a task first
      alert("Please select a task first");
    }
  };
  
  // Function to pause the timer
  // Pause the timer
  const pauseTimer = () => {
    // Stop the timer
    setIsRunning(false);
    // Stop check-in reminders when paused
    notificationService.stopCheckInReminders();
  };
  
  // Reset the timer
  const resetTimer = () => {
    // Stop the timer
    setIsRunning(false);
    // Stop check-in reminders
    notificationService.stopCheckInReminders();
    // Set time to either 5 min (break) or 25 min (work)
    setTimeLeft(isBreak ? breakDuration * 60 : 25 * 60);
  };
  
  // Select a task for the timer
  const selectTask = (id) => {
    // Remember which task we're working on
    setSelectedTaskId(id);
    // Reset session start time
    setSessionStartTime(null);
  };

  // Manual session completion
  const markSessionComplete = () => {
    if (!selectedTaskId) return;
    
    const task = tasks.find(t => t.id === selectedTaskId);
    
    // Stop the timer and check-in reminders
    setIsRunning(false);
    notificationService.stopCheckInReminders();
    
    // Add a (1) completed pomodoro to the selected task
    setTasks(prevTasks => 
      prevTasks.map(t => {
        if (t.id === selectedTaskId) {
          const newCompletedCount = t.completedPomodoros + 1;
          // Check if task should be auto-completed
          const shouldComplete = newCompletedCount >= t.estimatedPomodoros;
          
          return {
            ...t,
            completedPomodoros: newCompletedCount,
            // Auto-complete task if all pomodoros are done
            completed: shouldComplete ? true : t.completed,
            // Add completion timestamp if completing
            completedAt: shouldComplete ? new Date().toISOString() : t.completedAt
          };
        }
        return t;
      })
    );

    // Calculate session duration
    const sessionDuration = sessionStartTime ? Math.floor((Date.now() - sessionStartTime) / 1000) // Actual time
    : Math.floor((1500 - timeLeft)); // Time elapsed from timer
    
    // Send completion notification
    notificationService.notifyPomodoroComplete();

    // Show session completion modal
    setCurrentSessionData({
      taskId: selectedTaskId,
      taskName: task.title,
      category: task.category,
      duration: sessionDuration,
      estimatedDuration: 1500,
      completedPomodoros: 1
    });
    setShowSessionModal(true);
    
    // Switch to break mode with selected duration
    setIsBreak(true);
    // Set timer to selected break duration
    setTimeLeft(breakDuration * 60);
  };

  // Function to close session modal
  const closeSessionModal = () => {
    setShowSessionModal(false); // Hide popup
    setCurrentSessionData(null); // Clear data
    setSessionStartTime(null); // Clear start time
  };
  
  // HELPER FUNCTIONS - Small utility functions

  // Helper function to get priority color for border
  const getPriorityBorderColor = (priority) => {
    switch(priority) {
      case "high": return "border-l-red-500"; // Red for high
      case "medium": return "border-l-orange-500"; // Orange for medium
      case "low": return "border-l-green-500"; // Green for low
      default: return "border-l-gray-500"; // Grey for none
    }
  };
  
  // helper function to get priority label with colour
  const getPriorityLabel = (priority) => {
    switch(priority) {
      case "high": return { text: "High", color: "text-destructive", bg: "bg-destructive/10" };
      case "medium": return { text: "Medium", color: "text-primary", bg: "bg-primary/10" };
      case "low": return { text: "Low", color: "text-muted-foreground", bg: "bg-muted" };
      default: return { text: "Medium", color: "text-muted-foreground", bg: 'bg-muted' };
    }
  };
  
  // Helper function to format date display
  const formatDueDate = (dateString) => {
    const date = new Date(dateString + "T00:00:00"); // Add time to avoid timezone issues
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(date);
    dueDate.setHours(0, 0, 0, 0);
    
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Tomorrow";
    if (diffDays === -1) return "Yesterday";
    if (diffDays < 0) return `${Math.abs(diffDays)} days ago`;
    if (diffDays <= 7) return `In ${diffDays} days`;
    
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };
  
  // Sort tasks: tasks with due dates first (by date), then tasks without due dates
  const sortedTasks = [...tasks].sort((a, b) => {
    // Tasks with due dates come before tasks without due dates
    const aHasDate = a.dueDate && a.dueDate !== null;
    const bHasDate = b.dueDate && b.dueDate !== null;
    
    if (aHasDate && !bHasDate) return -1;
    if (!aHasDate && bHasDate) return 1;
    
    // Both have dates or both don't have dates
    if (aHasDate && bHasDate) {
      // Sort by due date (earliest first)
      const aDate = new Date(a.dueDate);
      const bDate = new Date(b.dueDate);
      return aDate - bDate;
    }
    
    // Neither has a date - maintain original order (by creation time/id)
    return a.id - b.id;
  });
  
  // Helper function to get page title
  const getPageTitle = () => {
    switch(activeTab) {
      case "dashboard": return "Dashboard";
      case "tasks": return "All Tasks";
      case "timer": return "Pomodoro Timer";
      case "insights": return "Insights";
      case "sessions": return "Sessions";
      default: return "TimeBox";
    }
  };
  
  // The part that actually displays on screen
  return (
    <div className="min-h-screen bg-background">
      {/* Header with page title and icons */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-center justify-between h-16 px-6 md:px-8">
            {/* Page Title */}
            <h1 className="text-xl font-semibold tracking-tight">{getPageTitle()}</h1>
            
            {/* Header Icons */}
            <div className="flex items-center gap-2">
              {/* Settings Icon */}
              <button
                onClick={() => setShowSettingsModal(true)}
                className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all hover:bg-accent h-9 w-9 text-muted-foreground hover:text-primary"
                aria-label="Open settings"
                title="Settings"
              >
                <SettingsIcon className="h-5 w-5" />
              </button>
              
              {/* Accessibility Dropdown */}
              <div className="relative accessibility-menu-wrapper">
                <button
                  onClick={() => setShowAccessibilityMenu(!showAccessibilityMenu)}
                  className={`inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all hover:bg-accent h-9 w-9 ${
                    (largeText || highContrast) ? 'text-primary' : 'text-muted-foreground hover:text-primary'
                  }`}
                  aria-label="Accessibility options"
                  title="Accessibility"
                >
                  <Eye className="h-5 w-5" />
                </button>
                
                {/* Dropdown */}
                {showAccessibilityMenu && (
                  <div className="absolute top-full right-0 mt-2 w-56 rounded-lg border bg-card shadow-lg z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="p-3 space-y-3">
                      {/* Larger Text Option */}
                      <button
                        onClick={toggleLargeText}
                        className="w-full flex items-center gap-3 text-left hover:bg-accent rounded-lg p-2 transition-colors"
                      >
                        <div className={`h-5 w-5 rounded border-2 flex items-center justify-center transition-colors ${
                          largeText ? 'bg-primary border-primary' : 'border-muted-foreground'
                        }`}>
                          {largeText && <Check className="h-3 w-3 text-primary-foreground" strokeWidth={3} />}
                        </div>
                        <span className="text-sm font-medium">Larger Text</span>
                      </button>

                      {/* High Contrast Option */}
                      <button
                        onClick={toggleHighContrast}
                        className="w-full flex items-center gap-3 text-left hover:bg-accent rounded-lg p-2 transition-colors"
                      >
                        <div className={`h-5 w-5 rounded border-2 flex items-center justify-center transition-colors ${
                          highContrast ? 'bg-primary border-primary' : 'border-muted-foreground'
                        }`}>
                          {highContrast && <Check className="h-3 w-3 text-primary-foreground" strokeWidth={3} />}
                        </div>
                        <span className="text-sm font-medium">High Contrast</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all hover:bg-accent h-9 w-9 text-muted-foreground hover:text-primary"
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              >
                {theme === "dark" ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>
      
      <div className="mx-auto max-w-5xl">
        {/* Main content area with padding */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 pb-24">
          
          {/* DASHBOARD TAB - Only show if this tab is active */}
          {activeTab === "dashboard" && (
            <DashboardView 
              tasks={tasks}
              onNavigate={setActiveTab}
              onToggleComplete={toggleComplete}
              onOpenEditModal={openEditModal}
            />
          )}
          
          {/* ALL TASKS TAB - Only show if this tab is active */}
          {activeTab === "tasks" && (
            <div className="space-y-8">
              {/* Header section with icon */}
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-primary/10 p-2">
                  <ClipboardList className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold tracking-tight">All Tasks</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    View and manage all your tasks
                  </p>
                </div>
              </div>
              
              {/* Task creation form - form to create new tasks */}
              <div className="rounded-xl border bg-card shadow-sm">
                <div className="p-6 space-y-6 pb-8">
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      New Task
                    </label>
                    <input
                      type="text"
                      value={newTask}
                      onChange={(e) => setNewTask(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addTask()}
                      placeholder="What needs to be done?"
                      className="flex h-11 w-full rounded-lg border border-input bg-background px-4 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all"
                    />
                  </div>
                  
                  {/* Due Date field */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Due Date (optional)
                    </label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="flex h-11 w-full rounded-lg border border-input bg-background px-4 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all"
                    />
                  </div>
                  
                  {/* Priority dropdown */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none flex items-center gap-2">
                      <AlertCircle className="h-4 w-4" />
                      Priority (optional)
                    </label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="flex h-11 w-full rounded-lg border border-input bg-background px-4 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all"
                    >
                      <option value="">Select priority (optional)</option>
                      <option value="high">🔴 High</option>
                      <option value="medium">🟠 Medium</option>
                      <option value="low">🟢 Low</option>
                    </select>
                  </div>
                  
                  {/* Category selection */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none flex items-center gap-2">
                      <Tag className="h-4 w-4" />
                      Category
                    </label>
                    
                    {!isAddingCategory ? (
                      <select
                        value={selectedCategory}
                        onChange={(e) => {
                          if (e.target.value === "add-new") {
                            setIsAddingCategory(true);
                          } else {
                            setSelectedCategory(e.target.value);
                          }
                        }}
                        className="flex h-11 w-full rounded-lg border border-input bg-background px-4 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all"
                      >
                        <option value="">Select a category (optional)</option>
                        {categories.map((cat, index) => (
                          <option key={index} value={cat}>{cat}</option>
                        ))}
                        <option value="add-new">+ Add new category</option>
                      </select>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newCategory}
                          onChange={(e) => setNewCategory(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') addCategory();
                          }}
                          placeholder="Enter category name"
                          className="flex h-11 flex-1 rounded-lg border border-input bg-background px-4 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all"
                          autoFocus
                        />
                        <button
                          onClick={addCategory}
                          className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-4"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            setIsAddingCategory(false);
                            setNewCategory("");
                          }}
                          className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent h-11 px-4"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                    
                    {/* show the average pomodoros suggestion if category has historical data */}
                    {categoryAverage && (
                      <div className="rounded-lg border bg-muted/50 p-3 flex items-start gap-3">
                        <div className="rounded bg-primary/10 p-1.5">
                          <Zap className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1 text-sm">
                          <p className="font-medium">Historical Insight</p>
                          <p className="text-muted-foreground">
                            Similar {selectedCategory} tasks took you {categoryAverage} pomodoros on average
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-sm font-medium">Estimated Pomodoros</span>
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => setEstimatedPomodoros(prev => Math.max(1, prev - 1))}
                        className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 w-10 hover:scale-105 active:scale-95"
                      >
                        <Minus className="h-4 w-4" />
                      </button>

                      <div className="flex items-center gap-2 min-w-[80px] justify-center">
                        <span className="text-2xl font-bold tabular-nums">
                          {estimatedPomodoros}
                        </span>
                        <Clock className="h-5 w-5 text-primary" />
                      </div>

                      <button 
                        onClick={() => {
                          // Increase the pomodoro count by 1
                          const newValue = estimatedPomodoros + 1;
                          // Update the count in the app's memory
                          setEstimatedPomodoros(newValue);
                          // If the new count is more than 4 pomodoros
                          if (newValue > 4) {
                            // Show the suggestion to break down the task
                            setShowSplitTaskAlert(true);
                          }
                        }}
                        className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 w-10 hover:scale-105 active:scale-95"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  
                  {/* Action buttons - responsive layout */}
                  <div className="flex flex-col gap-3 sm:flex-row pt-2">
                    {/* Save Template Button - Secondary */}
                    <button 
                      onClick={() => setShowSaveTemplateModal(true)}
                      className="inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-11 px-4 w-full sm:w-auto"
                      title="Save current settings as a template"
                    >
                      <Save className="h-4 w-4" />
                      <span className="sm:inline">Save Template</span>
                    </button>
                    
                    {/* Use Template Button - Secondary */}
                    <button 
                      onClick={() => setShowTemplateLibrary(true)}
                      className="inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-11 px-4 w-full sm:w-auto"
                      title="Use a saved template"
                    >
                      <Library className="h-4 w-4" />
                      <span className="sm:inline">Use Template</span>
                    </button>
                  </div>
                  
                  {/* Add Task Button - full width below other buttons */}
                  <div className="pt-2">
                    <button 
                      onClick={addTask}
                      className="inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8 w-full hover:shadow-lg active:scale-98"
                    >
                      <Plus className="h-4 w-4" />
                      Add Task
                    </button>
                  </div>
                  
                  {/* Alert popup for breaking down large tasks */}
                  {showSplitTaskAlert && (
                    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
                      <div className="rounded-xl border bg-card shadow-2xl max-w-lg w-full animate-in zoom-in-95 duration-200">
                        <div className="p-6 space-y-4">
                          <div className="flex items-start gap-4">
                            <div className="rounded-lg bg-primary/10 p-2">
                              <Zap className="h-5 w-5 text-primary" />
                            </div>
                            <div className="space-y-2 flex-1">
                              <h3 className="text-lg font-semibold">Consider Breaking This Down</h3>
                              <p className="text-sm text-muted-foreground">
                                Tasks over 4 Pomodoros are often more manageable when broken into smaller sub-tasks.
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <button 
                              onClick={() => setShowSplitTaskAlert(false)}
                              className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 flex-1"
                            >
                              Keep as is
                            </button>
                            <button 
                              onClick={() => {
                                setEstimatedPomodoros(4);
                                setShowSplitTaskAlert(false);
                              }}
                              className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 flex-1"
                            >
                              Break it down
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Task list - List of all tasks */}
              <div className="space-y-3">
                {tasks.length === 0 ? (
                  <div className="rounded-xl border border-dashed p-12">
                    <div className="flex flex-col items-center justify-center text-center space-y-3">
                      <div className="rounded-full bg-muted p-3">
                        <ClipboardList className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <p className="text-sm text-muted-foreground max-w-sm">
                        No tasks yet. Add one to get started.
                      </p>
                    </div>
                  </div>
                ) : (
                  sortedTasks.map(task => {
                    const priorityLabel = task.priority ? getPriorityLabel(task.priority) : null;
                    return (
                      <div 
                        key={task.id} 
                        className={`group rounded-xl border ${task.priority ? "border-l-4 " + getPriorityBorderColor(task.priority) : ""} bg-card shadow-sm transition-all hover:shadow-md ${
                          task.completed ? "opacity-60" : ""
                        }`}
                      >
                        <div className="p-4 flex items-center gap-4">
                          <button
                            onClick={(e) => toggleComplete(task.id, e)}
                            className={`peer h-5 w-5 shrink-0 rounded border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                              task.completed 
                                ? "bg-primary border-primary" 
                                : "border-primary hover:bg-primary/10"
                            }`}
                          >
                            {task.completed && (
                              <Check className="h-4 w-4 text-primary-foreground" strokeWidth={3} />
                            )}
                          </button>
                          
                          <div 
                            className="flex-1 min-w-0 space-y-1 cursor-pointer" 
                            onClick={() => openEditModal(task)}
                          >
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className={`text-sm font-medium leading-none ${task.completed ? "line-through text-muted-foreground" : ""}`}>
                                {task.title}
                              </p>
                              {/* Priority badge - only show if priority is set */}
                              {task.priority && priorityLabel && (
                                <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${priorityLabel.bg} ${priorityLabel.color}`}>
                                  <AlertCircle className="h-3 w-3" />
                                  {priorityLabel.text}
                                </span>
                              )}
                              {task.category && (
                                <span className="inline-flex items-center gap-1 rounded-full border bg-muted px-2 py-0.5 text-xs font-medium">
                                  <Tag className="h-3 w-3" />
                                  {task.category}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                <span>{task.completedPomodoros} / {task.estimatedPomodoros} completed</span>
                              </div>
                              {/* Due date display */}
                              {task.dueDate && (
                                <div className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  <span>{formatDueDate(task.dueDate)}</span>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-1">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditModal(task);
                              }}
                              className="opacity-0 group-hover:opacity-100 transition-all inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background hover:bg-primary/10 h-9 w-9 text-muted-foreground hover:text-primary"
                              title="Edit task"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteTask(task.id);
                              }}
                              className="opacity-0 group-hover:opacity-100 transition-all inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background hover:bg-destructive/10 h-9 w-9 text-muted-foreground hover:text-destructive"
                              title="Delete task"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}


          {/* Timer Tab - Only show if this tab is active */}
          {activeTab === "timer" && (
                      <div className="space-y-8">
                        {/* Header section with icon */}
                        <div className="flex items-center gap-3">
                          {/* Icon with coloured background */}
                          <div className="rounded-lg bg-primary/10 p-2">
                            <Timer className="h-6 w-6 text-primary" />
                          </div>
                          {/* Title and description */}
                          <div>
                            <h2 className="text-3xl font-bold tracking-tight">Pomodoro Timer</h2>
                            <p className="text-sm text-muted-foreground mt-1">
                              Focus on your tasks with the Pomodoro technique
                            </p>
                          </div>
                        </div>
                        
                        {/* Break duration selector - choose 5 or 15 minute breaks */}
                        <div className="rounded-xl border bg-card shadow-sm">
                          <div className="p-6">
                            <p className="text-sm font-medium mb-3">Break Duration</p>
                            <div className="flex gap-3">
                              <button
                                onClick={() => {
                                  setBreakDuration(5);
                                  // If currently on a break, update the timer
                                  if (isBreak) {
                                    setTimeLeft(5 * 60);
                                    setIsRunning(false);
                                  }
                                }}
                                className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
                                  breakDuration === 5
                                    ? "bg-primary text-primary-foreground"
                                    : "border border-input bg-background hover:bg-accent"
                                }`}
                              >
                                5 Minutes
                              </button>
                              <button
                                onClick={() => {
                                  setBreakDuration(15);
                                  // If currently on a break, update the timer
                                  if (isBreak) {
                                    setTimeLeft(15 * 60);
                                    setIsRunning(false);
                                  }
                                }}
                                className={`flex-1 py-3 px-4 rounded-lg text-sm font-medium transition-all ${
                                  breakDuration === 15
                                    ? "bg-primary text-primary-foreground"
                                    : "border border-input bg-background hover:bg-accent"
                                }`}
                              >
                                15 Minutes
                              </button>
                            </div>
                          </div>
                        </div>
                        
                        {/* Task selection for timer - only show if no task is selected */}
                        {!selectedTaskId && (
                          <div className="rounded-xl border bg-card shadow-sm">
                            <div className="p-6">
                              <p className="text-sm font-medium mb-4 flex items-center gap-2">
                                <Clock className="h-4 w-4 text-muted-foreground" />
                                Select a task to work on
                              </p>
                              <div className="space-y-2">
                                {tasks.filter(task => !task.completed).length === 0 ? (
                                  <div className="rounded-lg border border-dashed p-8">
                                    <p className="text-sm text-muted-foreground text-center">
                                      No active tasks. Create a task first!
                                    </p>
                                  </div>
                                ) : (
                                  tasks.filter(task => !task.completed).map(task => (
                                    <button
                                      key={task.id}
                                      onClick={() => selectTask(task.id)}
                                      className="w-full text-left p-4 rounded-lg border border-input bg-background hover:bg-accent hover:border-primary transition-all group"
                                    >
                                      <div className="flex items-center justify-between">
                                        <div className="font-medium group-hover:text-primary transition-colors">{task.title}</div>
                                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                          <Clock className="h-3.5 w-3.5" />
                                          <span>{task.completedPomodoros}/{task.estimatedPomodoros}</span>
                                        </div>
                                      </div>
                                    </button>
                                  ))
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {/* Display selected task - show selected task info if a task is selected */}
                        {selectedTaskId && (
                          <div className="rounded-xl border bg-card shadow-sm">
                            <div className="p-4 flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-primary/10 p-1.5">
                                  <Zap className="h-4 w-4 text-primary" />
                                </div>
                                <div>
                                  <div className="text-xs text-muted-foreground">Currently working on</div>
                                  <div className="font-semibold">{tasks.find(task => task.id === selectedTaskId)?.title}</div>
                                </div>
                              </div>
                              <button 
                                onClick={() => setSelectedTaskId(null)}
                                className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-4"
                              >
                                Change
                              </button>
                            </div>
                          </div>
                        )}
                        
                        {/* Timer display with animated countdown circle */}
                        <div className="rounded-xl border bg-card shadow-sm">
                          <div className="p-12 flex flex-col items-center space-y-8">
                            {/* Clickable Work/Break toggle badge with smooth colour transition */}
                            <button
                              onClick={() => {
                                // Toggle between work and break mode
                                setIsBreak(!isBreak);
                                // Reset timer to appropriate length (using selected break duration)
                                setTimeLeft(isBreak ? 25 * 60 : breakDuration * 60);
                                // Stop timer when switching modes
                                setIsRunning(false);
                              }}
                              className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-all duration-500 ease-in-out transform hover:scale-105 active:scale-95 ${
                                isBreak 
                                  ? 'bg-card text-foreground border-border hover:bg-muted' // Break time styling (light)
                                  : 'bg-foreground text-background border-foreground hover:opacity-90' // Work time styling (dark/inverted)
                              }`}
                            >
                              {isBreak ? (
                                <>
                                  <Coffee className="h-4 w-4" />
                                  Break Time
                                </>
                              ) : (
                                <>
                                  <Zap className="h-4 w-4" />
                                  Work Time
                                </>
                              )}
                            </button>
                            
                            {/* Animated countdown circle - grey filling up with black */}
                            <div className="relative">
                              {/* The SVG container rotated -90 degrees so the countdown starts at the top */}
                              <svg className="transform -rotate-90 w-72 h-72">
                                {/* Background grey circle - the track */}
                                <circle
                                  cx="144"
                                  cy="144"
                                  r="136"
                                  stroke="#e5e7eb"
                                  strokeWidth="10"
                                  fill="transparent"
                                />
                                
                                {/* Black progress circle that FILLS as time PASSES */}
                                <circle
                                  cx="144"
                                  cy="144"
                                  r="136"
                                  stroke="#000000"
                                  strokeWidth="10"
                                  fill="transparent"
                                  strokeDasharray={2 * Math.PI * 136}
                                  strokeDashoffset={2 * Math.PI * 136 * (timeLeft / (isBreak ? breakDuration * 60 : 1500))}
                                  strokeLinecap="round"
                                  className={isRunning ? 'timer-ring-pulse' : ''}
                                  style={{
                                    transition: 'stroke-dashoffset 1s linear'
                                  }}
                                />
                              </svg>
                              
                              {/* Timer display in the center */}
                              <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-7xl font-bold tabular-nums">
                                  {formatTime(timeLeft)}
                                </span>
                              </div>
                            </div>
                            
                            {/* Timer controls - timer control buttons */}
                            <div className="flex flex-wrap justify-center gap-3">
                              {!isRunning ? (
                                <button 
                                  onClick={startTimer}
                                  className="inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8 hover:shadow-lg active:scale-95"
                                >
                                  <Play className="h-4 w-4" />
                                  Start
                                </button>
                              ) : (
                                <button 
                                  onClick={pauseTimer}
                                  className="inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-11 px-8 active:scale-95"
                                >
                                  <Pause className="h-4 w-4" />
                                  Pause
                                </button>
                              )}
                              <button 
                                onClick={resetTimer}
                                className="inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-11 px-8 active:scale-95"
                              >
                                <RotateCcw className="h-4 w-4" />
                                Reset
                              </button>
                              
                              {/* Skip Break button - only show during breaks */}
                              {isBreak && (
                                <button 
                                  onClick={() => {
                                    // Stop the timer
                                    setIsRunning(false);
                                    // Switch back to work mode
                                    setIsBreak(false);
                                    // Reset to 25 minute work session
                                    setTimeLeft(25 * 60);
                                  }}
                                  className="inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8 hover:shadow-lg active:scale-95"
                                >
                                  <Zap className="h-4 w-4" />
                                  Skip Break
                                </button>
                              )}
                              
                              {/* Manual completion button - only show during work sessions */}
                              {selectedTaskId && !isBreak && (
                                <button 
                                  onClick={markSessionComplete}
                                  className="inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8 hover:shadow-lg active:scale-95"
                                >
                                  <Check className="h-4 w-4" />
                                  Mark Complete
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}


          {/* SESSIONS TAB - Only show if this tab is active */}
          {activeTab === "sessions" && <SessionsView tasks={tasks} />}

          {/* Insights tab - only show if this tab is active */}
          {activeTab === "insights" && <InsightsView tasks={tasks} />}
        </div>

        {/* Bottom navigation bar - the strip at the bottom with all the buttons */}
        <div className="fixed bottom-0 left-0 right-0 border-t bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
          <div className="mx-auto max-w-5xl">
            <nav className="flex items-center justify-around h-16 px-4">
              {/* Dashboard button - first button in the navigation bar */}
              <button 
                className={`inline-flex flex-col items-center justify-center gap-1 flex-1 h-full text-xs font-medium transition-all hover:text-primary ${
                  activeTab === "dashboard" 
                    ? "text-primary" 
                    : "text-muted-foreground"
                }`}
                onClick={() => setActiveTab("dashboard")}
              >
                <Home className="h-5 w-5" />
                <span>Dashboard</span>
              </button>
              
              {/* All Tasks button - second button in the navigation bar */}
              <button 
                className={`inline-flex flex-col items-center justify-center gap-1 flex-1 h-full text-xs font-medium transition-all hover:text-primary ${
                  activeTab === "tasks" 
                    ? "text-primary" 
                    : "text-muted-foreground"
                }`}
                onClick={() => setActiveTab("tasks")}
              >
                <ClipboardList className="h-5 w-5" />
                <span>All Tasks</span>
              </button>
              
              {/* Timer button - third button in the navigation bar */}
              <button 
                className={`inline-flex flex-col items-center justify-center gap-1 flex-1 h-full text-xs font-medium transition-all hover:text-primary ${
                  activeTab === "timer" 
                    ? "text-primary" 
                    : "text-muted-foreground"
                }`}
                onClick={() => setActiveTab("timer")}
              >
                <Timer className="h-5 w-5" />
                <span>Timer</span>
              </button>
              
              {/* Insights button - fourth button in the navigation bar */}
              <button 
                className={`inline-flex flex-col items-center justify-center gap-1 flex-1 h-full text-xs font-medium transition-all hover:text-primary ${
                  activeTab === "insights" 
                    ? "text-primary" 
                    : "text-muted-foreground"
                }`}
                onClick={() => setActiveTab("insights")}
              >
                <BarChart3 className="h-5 w-5" />
                <span>Insights</span>
              </button>
              
              {/* Sessions button - fifth button in the navigation bar */}
              <button 
                className={`inline-flex flex-col items-center justify-center gap-1 flex-1 h-full text-xs font-medium transition-all hover:text-primary ${
                  activeTab === "sessions" 
                    ? "text-primary" 
                    : "text-muted-foreground"
                }`}
                onClick={() => setActiveTab("sessions")}
              >
                <FileText className="h-5 w-5" />
                <span>Sessions</span>
              </button>
            </nav>
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />

      {/* Session Completion Modal */}
      {currentSessionData && (
        <SessionCompletionModal
          isOpen={showSessionModal}
          onClose={closeSessionModal}
          taskName={currentSessionData.taskName}
          taskId={currentSessionData.taskId}
          category={currentSessionData.category}
          duration={currentSessionData.duration}
          estimatedDuration={currentSessionData.estimatedDuration}
          completedPomodoros={currentSessionData.completedPomodoros}
        />
      )}

      {/* Template Library Modal */}
      {showTemplateLibrary && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="rounded-xl border bg-card shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
            <div className="p-6 space-y-6">
              {/* Modal Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <Library className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Template Library</h3>
                    <p className="text-sm text-muted-foreground">Choose a template to quickly create tasks</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowTemplateLibrary(false)}
                  className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all hover:bg-accent h-9 w-9 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Template List */}
              <div className="space-y-3">
                {templates.length === 0 ? (
                  <div className="rounded-lg border border-dashed p-12">
                    <div className="flex flex-col items-center justify-center text-center space-y-3">
                      <div className="rounded-full bg-muted p-3">
                        <BookTemplate className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">No templates yet</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          Save your current task settings as a template to reuse them later
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  templates.map(template => {
                    const priorityLabel = getPriorityLabel(template.priority);
                    return (
                      <div 
                        key={template.id} 
                        className="group rounded-lg border bg-background p-4 transition-all hover:shadow-md hover:border-primary"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-semibold">{template.name}</h4>
                              <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${priorityLabel.bg} ${priorityLabel.color}`}>
                                <AlertCircle className="h-3 w-3" />
                                {priorityLabel.text}
                              </span>
                              {template.category && (
                                <span className="inline-flex items-center gap-1 rounded-full border bg-muted px-2 py-0.5 text-xs font-medium">
                                  <Tag className="h-3 w-3" />
                                  {template.category}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                <span>{template.estimatedPomodoros} pomodoros</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => applyTemplate(template)}
                              className="inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4"
                            >
                              <Check className="h-4 w-4" />
                              Use
                            </button>
                            <button 
                              onClick={() => deleteTemplate(template.id)}
                              className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all hover:bg-destructive/10 h-9 w-9 text-muted-foreground hover:text-destructive"
                              title="Delete template"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Save Template Modal */}
      {showSaveTemplateModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="rounded-xl border bg-card shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-200">
            <div className="p-6 space-y-6">
              {/* Modal Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <Save className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Save as Template</h3>
                    <p className="text-sm text-muted-foreground">Reuse these settings later</p>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setShowSaveTemplateModal(false);
                    setTemplateName("");
                  }}
                  className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all hover:bg-accent h-9 w-9 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Template Name Input */}
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none">
                  Template Name
                </label>
                <input
                  type="text"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && saveAsTemplate()}
                  placeholder="e.g., Weekly Essay, Programming Task..."
                  className="flex h-11 w-full rounded-lg border border-input bg-background px-4 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all"
                  autoFocus
                />
              </div>

              {/* Current Settings Preview */}
              <div className="rounded-lg border bg-muted/50 p-4 space-y-2">
                <p className="text-sm font-medium">Template will include:</p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• {estimatedPomodoros} pomodoros</li>
                  {priority && <li>• {priority.charAt(0).toUpperCase() + priority.slice(1)} priority</li>}
                  {selectedCategory && <li>• Category: {selectedCategory}</li>}
                </ul>
              </div>

              {/* Modal Footer */}
              <div className="flex gap-3">
                <button 
                  onClick={() => {
                    setShowSaveTemplateModal(false);
                    setTemplateName("");
                  }}
                  className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-11 px-8 flex-1"
                >
                  Cancel
                </button>
                <button 
                  onClick={saveAsTemplate}
                  className="inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8 flex-1 hover:shadow-lg active:scale-98"
                >
                  <Save className="h-4 w-4" />
                  Save Template
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="rounded-xl border bg-card shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
            <div className="p-6 space-y-6">
              {/* Modal Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <Edit2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Edit Task</h3>
                    <p className="text-sm text-muted-foreground">Update task details</p>
                  </div>
                </div>
                <button 
                  onClick={closeEditModal}
                  className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all hover:bg-accent h-9 w-9 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Edit Form */}
              <div className="space-y-4">
                {/* Title */}
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none">
                    Task Title
                  </label>
                  <input
                    type="text"
                    value={editFormData.title}
                    onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                    placeholder="What needs to be done?"
                    className="flex h-11 w-full rounded-lg border border-input bg-background px-4 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all"
                  />
                </div>

                {/* Due Date */}
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={editFormData.dueDate}
                    onChange={(e) => setEditFormData({ ...editFormData, dueDate: e.target.value })}
                    className="flex h-11 w-full rounded-lg border border-input bg-background px-4 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all"
                  />
                </div>

                {/* Priority */}
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    Priority
                  </label>
                  <select
                    value={editFormData.priority}
                    onChange={(e) => setEditFormData({ ...editFormData, priority: e.target.value })}
                    className="flex h-11 w-full rounded-lg border border-input bg-background px-4 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all"
                  >
                    <option value="high">🔴 High</option>
                    <option value="medium">🟠 Medium</option>
                    <option value="low">🟢 Low</option>
                  </select>
                </div>

                {/* Category */}
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none flex items-center gap-2">
                    <Tag className="h-4 w-4" />
                    Category
                  </label>
                  <select
                    value={editFormData.category}
                    onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                    className="flex h-11 w-full rounded-lg border border-input bg-background px-4 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all"
                  >
                    <option value="">Select a category (optional)</option>
                    {categories.map((cat, index) => (
                      <option key={index} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Estimated Pomodoros */}
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none">
                    Estimated Pomodoros
                  </label>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => setEditFormData({ ...editFormData, estimatedPomodoros: Math.max(1, editFormData.estimatedPomodoros - 1) })}
                      className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 w-10 hover:scale-105 active:scale-95"
                    >
                      <Minus className="h-4 w-4" />
                    </button>

                    <div className="flex items-center gap-2 min-w-[80px] justify-center">
                      <span className="text-2xl font-bold tabular-nums">
                        {editFormData.estimatedPomodoros}
                      </span>
                      <Clock className="h-5 w-5 text-primary" />
                    </div>

                    <button 
                      onClick={() => setEditFormData({ ...editFormData, estimatedPomodoros: editFormData.estimatedPomodoros + 1 })}
                      className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 w-10 hover:scale-105 active:scale-95"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Notes/Description */}
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Notes
                  </label>
                  <textarea
                    value={editFormData.notes}
                    onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                    placeholder="Add any notes or description..."
                    rows={3}
                    className="flex w-full rounded-lg border border-input bg-background px-4 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-all resize-none"
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex gap-3 pt-2">
                <button 
                  onClick={closeEditModal}
                  className="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-11 px-8 flex-1"
                >
                  Cancel
                </button>
                <button 
                  onClick={updateTask}
                  className="inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8 flex-1 hover:shadow-lg active:scale-98"
                >
                  <Check className="h-4 w-4" />
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Make app available to other files
export default App;
