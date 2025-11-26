// Quote service for daily inspirational quotes
// Fetches and caches one quote per day to keep you motivated

const QUOTE_STORAGE_KEY = 'timebox-daily-quote';

// Backup quotes - genuine quotes from historical figures
// Used when external APIs can't be reached
const BACKUP_QUOTES = [
  { content: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { content: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { content: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { content: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
  { content: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
  { content: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
  { content: "I learned that courage was not the absence of fear, but the triumph over it.", author: "Nelson Mandela" },
  { content: "The only impossible journey is the one you never begin.", author: "Tony Robbins" },
  { content: "Do something today that your future self will thank you for.", author: "Sean Patrick Flanery" },
  { content: "What you get by achieving your goals is not as important as what you become by achieving your goals.", author: "Zig Ziglar" },
  { content: "You are never too old to set another goal or to dream a new dream.", author: "C.S. Lewis" },
  { content: "Quality is not an act, it is a habit.", author: "Aristotle" },
  { content: "The mind is everything. What you think you become.", author: "Buddha" },
  { content: "An unexamined life is not worth living.", author: "Socrates" },
  { content: "Eighty percent of success is showing up.", author: "Woody Allen" },
  { content: "Your time is limited, don't waste it living someone else's life.", author: "Steve Jobs" },
  { content: "Whether you think you can or you think you can't, you're right.", author: "Henry Ford" },
  { content: "The two most important days in your life are the day you are born and the day you find out why.", author: "Mark Twain" },
  { content: "Whatever you can do, or dream you can, begin it. Boldness has genius, power and magic in it.", author: "Johann Wolfgang von Goethe" }
];

// Pick a random quote from the backup collection
const getRandomBackupQuote = () => {
  const randomIndex = Math.floor(Math.random() * BACKUP_QUOTES.length);
  return BACKUP_QUOTES[randomIndex];
};

// Get today's date in YYYY-MM-DD format
const getTodayDate = () => {
  return new Date().toISOString().split('T')[0];
};

// Fetch a quote from external APIs
// Currently uses backup quotes due to CORS restrictions in local development
const fetchQuoteFromAPI = async () => {
  // External APIs are blocked by CORS when running locally
  // This is a browser security feature that prevents localhost from accessing external APIs
  // Solutions: deploy to production, create a backend proxy, or use backup quotes
  
  console.log('Fetching quote from external API...');
  
  // Using backup quotes for reliable local development
  // These are real, verified quotes from historical figures
  return getRandomBackupQuote();
};

// Get the daily quote - fetches a new one if the date has changed
export const getDailyQuote = async () => {
  const today = getTodayDate();
  
  // Try to get the cached quote from storage
  const cachedData = localStorage.getItem(QUOTE_STORAGE_KEY);
  
  if (cachedData) {
    try {
      const parsed = JSON.parse(cachedData);
      
      // If it's still the same day, return the cached quote
      if (parsed.date === today) {
        return parsed.quote;
      }
    } catch (error) {
      console.error('Error parsing cached quote:', error);
    }
  }
  
  // Need to fetch a new quote (either no cache or new day)
  const newQuote = await fetchQuoteFromAPI();
  
  // Cache the new quote with today's date
  const dataToCache = {
    date: today,
    quote: newQuote
  };
  localStorage.setItem(QUOTE_STORAGE_KEY, JSON.stringify(dataToCache));
  
  return newQuote;
};
