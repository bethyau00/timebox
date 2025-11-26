// InsightsView.js
// Separate component for the Insights tab with data visualisations using Shadcn components
import React, { useState, useEffect } from "react"; // Import React to build the component
import {
  AreaChart, // Import area chart (filled chart with gradient)
  Area, // The actual area shape
  BarChart, // Import bar chart (vertical/horizontal bars)
  Bar, // The actual bars
  PieChart, // Import pie/donut chart
  Pie, // The actual pie slices
  Cell, // Individual slice in pie chart
  XAxis, // Bottom axis showing labels
  YAxis, // Left axis showing numbers
  CartesianGrid, // Background grid lines
  Tooltip, // Popup that shows when hovering
  ResponsiveContainer, // Makes chart resize with screen
  Legend // Shows what colours mean
} from "recharts"; // Import chart components from Recharts library
import {
  TrendingUp, // Upward arrow icon
  TrendingDown, // Downward arrow icon
  Target, // Bullseye target icon
  Clock, // Clock icon
  Activity, // Activity/pulse icon
  Award, // Trophy/award icon
  BarChart3, // Bar chart icon
  Calendar, // Calendar icon
  CheckCircle2, // Tick/checkmark in circle icon
  Zap // Lightning bolt icon
} from "lucide-react"; // Import professional icons from Lucide
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./components/ui/card"; // Import REAL Shadcn card components!
import { sessionStorage } from "./utils/sessionStorage"; // Import session storage utilities
import { startOfWeek, endOfWeek, subWeeks } from "date-fns"; // Import date utilities

// Main Insights component that shows all statistics and charts
function InsightsView({ tasks }) {
  // State for week-over-week comparison data
  const [weekComparison, setWeekComparison] = useState(null);
  // State to force refresh when sessions change
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  // Force component update when tasks change
  const [, forceUpdate] = useState(0);

  // Calculate week-over-week comparison on component mount and when tasks change
  useEffect(() => {
    calculateWeekComparison();
    // Force update to ensure all calculations refresh
    forceUpdate(prev => prev + 1);
  }, [tasks, refreshTrigger]);
  
  // Set up interval to check for new sessions
  useEffect(() => {
    // Refresh every 2 seconds to catch new sessions
    const interval = setInterval(() => {
      setRefreshTrigger(prev => prev + 1);
    }, 2000);
    
    return () => clearInterval(interval);
  }, []);

  // Helper function to get start of week (Monday)
  const getWeekStart = (date) => {
    return startOfWeek(date, { weekStartsOn: 1 }); // 1 = Monday
  };

  // Helper function to get end of week (Sunday)
  const getWeekEnd = (date) => {
    return endOfWeek(date, { weekStartsOn: 1 }); // 1 = Monday
  };

  // Calculate week-over-week comparison
  const calculateWeekComparison = () => {
    const now = new Date();
    
    // Get current week date range (Monday to Sunday)
    const currentWeekStart = getWeekStart(now);
    const currentWeekEnd = getWeekEnd(now);
    
    // Get previous week date range
    const previousWeekStart = getWeekStart(subWeeks(now, 1));
    const previousWeekEnd = getWeekEnd(subWeeks(now, 1));
    
    // Get sessions for both weeks
    const currentWeekSessions = sessionStorage.getSessionsByDateRange(currentWeekStart, currentWeekEnd);
    const previousWeekSessions = sessionStorage.getSessionsByDateRange(previousWeekStart, previousWeekEnd);
    
    // Calculate total pomodoros for each week
    const currentWeekPomodoros = currentWeekSessions.reduce((sum, session) => {
      return sum + (session.completedPomodoros || 0);
    }, 0);
    
    const previousWeekPomodoros = previousWeekSessions.reduce((sum, session) => {
      return sum + (session.completedPomodoros || 0);
    }, 0);
    
    // Calculate percentage change
    let percentageChange = 0;
    let changeDirection = "same"; // 'up', 'down', or 'same'
    
    if (previousWeekPomodoros > 0) {
      percentageChange = Math.round(((currentWeekPomodoros - previousWeekPomodoros) / previousWeekPomodoros) * 100);
      if (percentageChange > 0) {
        changeDirection = "up";
      } else if (percentageChange < 0) {
        changeDirection = "down";
      }
    } else if (currentWeekPomodoros > 0) {
      // If there were no pomodoros last week but there are this week
      percentageChange = 100;
      changeDirection = "up";
    }
    
    setWeekComparison({
      currentWeekPomodoros,
      previousWeekPomodoros,
      percentageChange: Math.abs(percentageChange),
      changeDirection
    });
  };
  
  // Calculate basic statistics from the tasks - using useMemo to ensure recalculation when tasks change
  // Count how many tasks have been marked as completed
  const completedTasks = React.useMemo(() => {
    return tasks.filter(task => task.completed).length;
  }, [tasks]);
  
  // Add up all the completed pomodoros across all tasks
  const totalPomodoros = React.useMemo(() => {
    return tasks.reduce((sum, task) => sum + task.completedPomodoros, 0);
  }, [tasks]);
  
  // Add up all the estimated pomodoros across all tasks
  const totalEstimated = React.useMemo(() => {
    return tasks.reduce((sum, task) => sum + task.estimatedPomodoros, 0);
  }, [tasks]);
  
  // Work out the average number of pomodoros per task
  const avgPomodorosPerTask = React.useMemo(() => {
    return tasks.length > 0 
      ? (totalPomodoros / tasks.length).toFixed(1) // Divide total by number of tasks, round to 1 decimal
      : 0; // If no tasks, show 0
  }, [tasks, totalPomodoros]);
  
  // Calculate completion rate as a percentage
  // What percentage of tasks have been completed?
  const completionRate = React.useMemo(() => {
    return tasks.length > 0 
      ? ((completedTasks / tasks.length) * 100).toFixed(0) // Convert to percentage, round to whole number
      : 0; // If no tasks, show 0%
  }, [tasks, completedTasks]);

  // Work out accuracy - how close estimates are to actual completion
  // Did we complete more or fewer pomodoros than estimated?
  const accuracyRate = React.useMemo(() => {
    return totalEstimated > 0
      ? ((totalPomodoros / totalEstimated) * 100).toFixed(0) // Compare actual to estimate, as percentage
      : 0; // If no estimates, show 0%
  }, [totalPomodoros, totalEstimated]);

  // Calculate total focused time in hours
  // Each pomodoro is 25 minutes, convert to hours
  const totalHours = React.useMemo(() => {
    return (totalPomodoros * 25 / 60).toFixed(1);
  }, [totalPomodoros]);

  // Prepare data for the last 7 days chart - NOW TRACKING COMPLETED TASKS
  // Get last 7 days of dates
  const getLast7Days = () => {
    const days = []; // Create empty list to store the days
    const today = new Date(); // Get today's date
    
    // Loop backwards through the last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today); // create a new date object
      date.setDate(date.getDate() - i); // Go back i dayss from today
      
      // Format the date nicely (Mon, Tue, Wed, etc.)
      const dayName = date.toLocaleDateString('en-GB', { weekday: 'short' });
      
      //add this day to our list
      days.push({
        day: dayName, // Name of the day (Mon, Tue, etc.)
        tasks: 0 // Start with zero tasks completed, will count them next
      });
    }
    return days; // Return the list of 7 days
  };

  const last7DaysData = React.useMemo(() => {
    const daysData = getLast7Days(); // Get the 7 days data structure
    
    // Count completed tasks for each day (simulated - in reality will track this with timestamps)
    // For now, distribute completed tasks across the week for demonstration
    if (completedTasks > 0) { // Only if there are completed tasks to distribute
      // Simple distribution - would want to track actual completion dates in production
      const tasksPerDay = Math.floor(completedTasks / 7); // Divide evenly across 7 days
      const remainder = completedTasks % 7; // Any leftover tasks
      
      // Go through each day and assign completed tasks
      daysData.forEach((day, index) => {
        // Give each day the base amount, plus 1 extra if there are leftovers
        day.tasks = tasksPerDay + (index < remainder ? 1 : 0);
      });
    }
    
    return daysData;
  }, [completedTasks]);

  // Prepare data for task completion pie chart
  // Create two slices: completed tasks and in-progress tasks
  const taskStatusData = React.useMemo(() => {
    return [
      { name: "Completed", value: completedTasks }, // Number of completed tasks
      { name: "In Progress", value: tasks.length - completedTasks } // Number still in progress
    ];
  }, [tasks, completedTasks]);

  // Prepare data for top 5 tasks by pomodoros
  const topTasksData = React.useMemo(() => {
    return tasks
      .filter(task => task.completedPomodoros > 0) // Only include tasks with at least 1 completed pomodoro
      .sort((a, b) => b.completedPomodoros - a.completedPomodoros) // Sort by most pomodoros first
      .slice(0, 5) // Take only the top 5
      .map(task => ({ // Transform into format needed for the chart
        // Shorten long task names so they fit in the chart
        name: task.title.length > 15 ? task.title.substring(0, 15) + "..." : task.title,
        pomodoros: task.completedPomodoros // Number of pomodoros completed
      }));
  }, [tasks]);

  // Custom tooltip styling for charts - shows when you hover over data points
  const CustomTooltip = ({ active, payload, label }) => {
    // Only show tooltip if hovering over a data point
    if (active && payload && payload.length) {
      return (
        // Styled tooltip box using Shadcn Card component
        <Card className="shadow-lg">
          <CardContent className="p-3">
            {/* Show the label (e.g., day name) */}
            <p className="text-sm font-medium mb-1">{label}</p>
            {/* Show the value (number of tasks completed) with a dot indicator */}
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full bg-primary" />
              <p className="text-sm text-muted-foreground">
                {payload[0].value} {payload[0].value === 1 ? "task" : "tasks"}
              </p>
            </div>
          </CardContent>
        </Card>
      );
    }
    return null; // Don't show anything if not hovering
  };

  // Shadcn colour scheme for charts
  // Uses the CSS variables defined in globals.css
  const COLORS = ["hsl(var(--primary))", "hsl(var(--muted))"];

  return (
    <div className="space-y-8">
      {/* Header section with icon */}
      <div className="flex items-center gap-3">
        {/* Icon with coloured background */}
        <div className="rounded-lg bg-primary/10 p-2">
          <BarChart3 className="h-6 w-6 text-primary" />
        </div>
        {/* Title and description */}
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Productivity Insights</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Track your progress and performance
          </p>
        </div>
      </div>

      {/* Week-over-week comparison - displayed prominently at top */}
      {weekComparison && weekComparison.currentWeekPomodoros > 0 && (
        <Card className="border-2 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {/* Icon based on trend direction */}
                <div className={`rounded-lg p-3 ${
                  weekComparison.changeDirection === "up" 
                    ? "bg-primary/10" 
                    : weekComparison.changeDirection === "down"
                    ? "bg-muted"
                    : "bg-muted"
                }`}>
                  {weekComparison.changeDirection === "up" ? (
                    <TrendingUp className="h-6 w-6 text-primary" />
                  ) : weekComparison.changeDirection === "down" ? (
                    <TrendingDown className="h-6 w-6 text-muted-foreground" />
                  ) : (
                    <Activity className="h-6 w-6 text-muted-foreground" />
                  )}
                </div>
                
                {/* Message text */}
                <div>
                  <p className="text-lg font-semibold">
                    {weekComparison.changeDirection === "up" && weekComparison.percentageChange > 0 ? (
                      <>
                        {weekComparison.percentageChange}% more productive than last week 📈
                      </>
                    ) : weekComparison.changeDirection === "down" ? (
                      <>
                        {weekComparison.percentageChange}% less than last week 📉
                      </>
                    ) : (
                      <>
                        Same productivity as last week
                      </>
                    )}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {weekComparison.currentWeekPomodoros} pomodoros this week vs {weekComparison.previousWeekPomodoros} last week
                  </p>
                </div>
              </div>
              
              {/* Visual percentage badge */}
              {weekComparison.percentageChange > 0 && (
                <div className={`rounded-full px-4 py-2 font-bold text-2xl ${
                  weekComparison.changeDirection === "up"
                    ? "bg-primary/10 text-primary"
                    : "bg-muted text-muted-foreground"
                }`}>
                  {weekComparison.changeDirection === "up" ? "+" : "-"}{weekComparison.percentageChange}%
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Show a different message if no pomodoros this week yet */}
      {weekComparison && weekComparison.currentWeekPomodoros === 0 && weekComparison.previousWeekPomodoros > 0 && (
        <Card className="border-2 border-dashed">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-muted p-3">
                <Calendar className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="text-lg font-semibold">
                  No pomodoros completed this week yet
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  You completed {weekComparison.previousWeekPomodoros} pomodoros last week. Start a session to begin tracking.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Show message if no data yet */}
      {tasks.length === 0 ? (
        // Empty state - shown when there are no tasks, using Shadcn Card
        <Card className="border-dashed">
          <CardContent className="p-12">
            <div className="flex flex-col items-center justify-center text-center space-y-3">
              {/* Large icon in a circle */}
              <div className="rounded-full bg-muted p-4">
                <BarChart3 className="h-8 w-8 text-muted-foreground" />
              </div>
              {/* Message to encourage creating tasks */}
              <div className="space-y-2">
                <h3 className="text-lg font-semibold">No Data Yet</h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Start creating and completing tasks to see your statistics and insights.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Top Statistics Cards - four key metrics displayed in a grid using Shadcn Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            
            {/* Tasks completed card - shows how many tasks are done */}
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-row items-center justify-between space-y-0">
                {/* Left side: number and description */}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Tasks Completed</p>
                  <p className="text-3xl font-bold tabular-nums">{completedTasks}</p>
                  <p className="text-xs text-muted-foreground">
                    out of {tasks.length} total
                  </p>
                </div>
                {/* Right side: icon */}
                <div className="rounded-lg bg-primary/10 p-2.5">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                </div>
              </CardContent>
            </Card>

            {/* Total pomodoros card - shows total focused sessions */}
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-row items-center justify-between space-y-0">
                {/* Left side: number and description */}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Total Sessions</p>
                  <p className="text-3xl font-bold tabular-nums">{totalPomodoros}</p>
                  <p className="text-xs text-muted-foreground">
                    {totalHours} hours focused
                  </p>
                </div>
                {/* Right side: icon */}
                <div className="rounded-lg bg-primary/10 p-2.5">
                  <Clock className="h-5 w-5 text-primary" />
                </div>
              </CardContent>
            </Card>

            {/* Completion rate card - shows percentage of tasks completed */}
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-row items-center justify-between space-y-0">
                {/* Left side: percentage and description */}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Completion Rate</p>
                  <p className="text-3xl font-bold tabular-nums">{completionRate}%</p>
                  {/* Show encouraging message based on completion rate */}
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    {completionRate >= 70 ? "Excellent" : completionRate >= 40 ? "Good" : "Keep going"}
                  </p>
                </div>
                {/* Right side: icon */}
                <div className="rounded-lg bg-primary/10 p-2.5">
                  <Target className="h-5 w-5 text-primary" />
                </div>
              </CardContent>
            </Card>

            {/* Average per task card - shows typical pomodoros per task */}
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-row items-center justify-between space-y-0">
                {/* Left side: average number and description */}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Avg Per Task</p>
                  <p className="text-3xl font-bold tabular-nums">{avgPomodorosPerTask}</p>
                  <p className="text-xs text-muted-foreground">
                    sessions per task
                  </p>
                </div>
                {/* Right side: icon */}
                <div className="rounded-lg bg-primary/10 p-2.5">
                  <Activity className="h-5 w-5 text-primary" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Weekly Activity Area Chart - using Shadcn Card component */}
          <Card>
            <CardHeader>
              {/* Chart title and description using Shadcn components */}
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <CardTitle>Last 7 Days Activity</CardTitle>
              </div>
              <CardDescription>Your daily task completions</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Responsive container that adjusts chart size */}
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart 
                  data={last7DaysData}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }} // Add some room.....
                >
                  <defs>
                    {/* Gradient fill for the area under the line - makes it look sleek like Shadcn */}
                    <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                      {/* Top of gradient is more opaque */}
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                      {/* Bottom fades to transparent */}
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  {/* Background grid lines - subtle dotted lines, no vertical lines like Shadcn */}
                  <CartesianGrid 
                    strokeDasharray="3 3" 
                    stroke="hsl(var(--border))" 
                    vertical={false} 
                  />
                  {/* Bottom axis showing day names - styled like Shadcn */}
                  <XAxis 
                    dataKey="day" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false} // Remove little tick marks for cleaner look
                    axisLine={false} // Remove the axis line itself
                    tickMargin={8} // Space between axis and labels
                  />
                  {/* Left axis showing numbers - styled like Shadcn */}
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false} // Remove little tick marks
                    axisLine={false} // Remove the axis line itself
                    tickMargin={8} // Space between axis and labels
                  />
                  {/* Tooltip that appears when hovering over the chart */}
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'hsl(var(--muted))', strokeWidth: 1 }} />
                  {/* The actual area chart - filled shape showing data */}
                  <Area 
                    type="natural" // Smooth curved line like Shadcn (more natural than 'monotone')
                    dataKey="tasks" // Use the tasks data instead of pomodoros
                    stroke="hsl(var(--primary))" // Line colour
                    strokeWidth={2} // Line thickness
                    fill="url(#colorTasks)" // Fill with our gradient
                    dot={false} // Hide dots by default for cleaner look
                    activeDot={{ 
                      r: 4, 
                      fill: 'hsl(var(--primary))',
                      stroke: 'hsl(var(--background))',
                      strokeWidth: 2 
                    }} // Show larger dot when hovering
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Two Column Layout for Pie and Bar Charts */}
          {/* Grid that shows two charts side-by-side on larger screens */}
          <div className="grid gap-4 md:grid-cols-2">
            
            {/* Task Status Pie Chart - shows completed vs in progress as a donut, using real Shadcn Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-muted-foreground" />
                  <CardTitle>Task Status</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {/* Only show chart if there's data, otherwise show a message */}
                {taskStatusData[0].value === 0 && taskStatusData[1].value === 0 ? (
                  <div className="flex items-center justify-center h-[200px] text-sm text-muted-foreground">
                    No task data available
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      {/* Donut chart (pie with inner radius) */}
                      <Pie
                        data={taskStatusData} // Use our completed/in-progress data
                        cx="50%" // Centre horizontally
                        cy="50%" // Centre vertically
                        innerRadius={60} // Size of the hole in the middle
                        outerRadius={80} // Outer edge of the donut
                        paddingAngle={4} // Small gap between slices
                        dataKey="value" // Use the 'value' field for slice sizes
                      >
                        {/* Colour each slice according to our colour scheme */}
                        {taskStatusData.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={COLORS[index]}
                            stroke="hsl(var(--background))" // Add white border like Shadcn
                            strokeWidth={2}
                          />
                        ))}
                      </Pie>
                      {/* Show tooltip on hover */}
                      <Tooltip content={<CustomTooltip />} />
                      {/* Legend at the bottom showing what each colour means */}
                      <Legend 
                        verticalAlign="bottom" 
                        height={36}
                        iconType="circle" // Use circles instead of squares
                        formatter={(value) => <span className="text-sm text-muted-foreground">{value}</span>}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Top Tasks Bar Chart - shows which tasks had most pomodoros, using real Shadcn Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-muted-foreground" />
                  <CardTitle>Top Tasks</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {/* Only show chart if there are tasks with completed pomodoros */}
                {topTasksData.length === 0 ? (
                  <div className="flex items-center justify-center h-[200px] text-sm text-muted-foreground">
                    Complete tasks to see top performers
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={200}>
                    {/* Horizontal bar chart (bars go left to right) */}
                    <BarChart 
                      data={topTasksData} 
                      layout="vertical"
                      margin={{ top: 5, right: 10, left: 0, bottom: 5 }} // Add some room
                    >
                      {/* Background grid lines - no vertical lines like Shadcn */}
                      <CartesianGrid 
                        strokeDasharray="3 3" 
                        stroke="hsl(var(--border))" 
                        horizontal={false} 
                      />
                      {/* Bottom axis showing numbers */}
                      <XAxis 
                        type="number" 
                        stroke="hsl(var(--muted-foreground))" 
                        fontSize={11}
                        tickLine={false} // Remove tick marks
                        axisLine={false} // Remove axis line
                        tickMargin={8}
                      />
                      {/* Left axis showing task names */}
                      <YAxis 
                        type="category" 
                        dataKey="name" // Show task names
                        stroke="hsl(var(--muted-foreground))" 
                        width={100} // Space for task names
                        fontSize={11}
                        tickLine={false} // Remove tick marks
                        axisLine={false} // Remove axis line
                      />
                      {/* Tooltip on hover */}
                      <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
                      {/* The bars themselves */}
                      <Bar 
                        dataKey="pomodoros" // Bar length based on pomodoro count
                        fill="hsl(var(--primary))" // Bar colour
                        radius={[0, 4, 4, 0]} // Rounded corners on right side only
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Insights Summary - text-based insights using real Shadcn Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                <CardTitle>Your Summary</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {/* Three columns of text insights */}
              <div className="grid gap-4 md:grid-cols-3">
                
                {/* Completion summary - tells user how many tasks they've finished */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    {/* Small icon with coloured background */}
                    <div className="rounded-lg bg-primary/10 p-1.5">
                      <Target className="h-4 w-4 text-primary" />
                    </div>
                    <p className="text-sm font-medium">Task Progress</p>
                  </div>
                  {/* Personalised message based on how many tasks completed */}
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    You've completed <span className="font-semibold text-foreground">{completedTasks}</span> out of <span className="font-semibold text-foreground">{tasks.length}</span> tasks.
                    {/* Show different encouragement based on completion rate */}
                    {completionRate >= 70 && " Excellent work."}
                    {completionRate >= 40 && completionRate < 70 && " Keep going!"}
                    {completionRate < 40 && " You've got this."}
                  </p>
                </div>
                
                {/* Time investment summary - shows total focused time */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    {/* Small icon with coloured background */}
                    <div className="rounded-lg bg-primary/10 p-1.5">
                      <Clock className="h-4 w-4 text-primary" />
                    </div>
                    <p className="text-sm font-medium">Time Invested</p>
                  </div>
                  {/* Convert pomodoros to minutes and hours */}
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    You've invested <span className="font-semibold text-foreground">{totalPomodoros * 25} minutes</span> of focused work time.
                    That's <span className="font-semibold text-foreground">{totalHours} hours</span> of productivity!
                  </p>
                </div>
                
                {/* Accuracy summary - shows how accurate estimates were */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    {/* Small icon with coloured background */}
                    <div className="rounded-lg bg-primary/10 p-1.5">
                      <TrendingUp className="h-4 w-4 text-primary" />
                    </div>
                    <p className="text-sm font-medium">Estimation Accuracy</p>
                  </div>
                  {/* Feedback on how well they estimated task length */}
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Your estimation accuracy is <span className="font-semibold text-foreground">{accuracyRate}%</span>.
                    {/* Personalised encouragement based on accuracy */}
                    {accuracyRate >= 90 && " You're brilliant at planning!"}
                    {accuracyRate >= 70 && accuracyRate < 90 && " Your estimates are getting better!"}
                    {accuracyRate < 70 && " Keep tracking to improve your estimates!"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

// Make this component available to other files
export default InsightsView;
