import React, { useState, useEffect } from 'react';
import { Check, X, Clock, Target, Star, TrendingUp, Tag, AlertCircle } from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter 
} from './ui/dialog';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { sessionStorage } from '../utils/sessionStorage';

const SessionCompletionModal = ({ 
  isOpen, 
  onClose, 
  taskName, 
  taskId,
  category,
  duration, 
  estimatedDuration,
  completedPomodoros 
}) => {
  const [notes, setNotes] = useState('');
  const [focusQuality, setFocusQuality] = useState(0);
  const [productivity, setProductivity] = useState([50]);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [obstacles, setObstacles] = useState('');
  const [showTagSuggestions, setShowTagSuggestions] = useState(false);
  const [availableTags, setAvailableTags] = useState([]);
  const [notesTemplate, setNotesTemplate] = useState('');
  const [characterCount, setCharacterCount] = useState(0);

  // Load available tags
  useEffect(() => {
    if (isOpen) {
      const allTags = sessionStorage.getAllTags();
      setAvailableTags(allTags);
    }
  }, [isOpen]);

  // Update character count
  useEffect(() => {
    setCharacterCount(notes.length);
  }, [notes]);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setNotes('');
      setFocusQuality(0);
      setProductivity([50]);
      setTags([]);
      setTagInput('');
      setObstacles('');
      setNotesTemplate('');
      setCharacterCount(0);
    }
  }, [isOpen]);

  // Handle focus quality rating
  const handleFocusQualityClick = (rating) => {
    setFocusQuality(rating);
  };

  // Handle tag addition
  const addTag = (tag) => {
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setTagInput('');
      setShowTagSuggestions(false);
    }
  };

  // Handle tag removal
  const removeTag = (tagToRemove) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  // Handle tag input change
  const handleTagInputChange = (e) => {
    setTagInput(e.target.value);
    setShowTagSuggestions(e.target.value.length > 0);
  };

  // Handle tag input key press
  const handleTagInputKeyPress = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      addTag(tagInput.trim());
    }
  };

  // Get filtered tag suggestions
  const getTagSuggestions = () => {
    if (!tagInput) return [];
    return availableTags.filter(tag => 
      tag.toLowerCase().includes(tagInput.toLowerCase()) && !tags.includes(tag)
    );
  };

  // Apply notes template
  const applyTemplate = (template) => {
    const templates = {
      'what-went-well': '✅ What went well:\n- \n\n',
      'challenges': '⚠️ What was challenging:\n- \n\n',
      'insights': '💡 Key insights:\n- \n\n',
      'tomorrow': '📅 Tomorrow\'s focus:\n- \n\n',
      'full': '✅ What went well:\n- \n\n⚠️ What was challenging:\n- \n\n💡 Key insights:\n- \n\n📅 Next steps:\n- \n\n'
    };
    
    setNotes(notes + templates[template]);
    setNotesTemplate('');
  };

  // Handle save
  const handleSave = () => {
    const sessionData = {
      taskId,
      taskName,
      category,
      duration,
      estimatedDuration,
      completedPomodoros,
      notes,
      focusQuality: focusQuality || undefined,
      productivity: productivity[0],
      tags: tags.length > 0 ? tags : undefined,
      obstacles: obstacles || undefined
    };

    sessionStorage.addSession(sessionData);
    onClose();
  };

  // Handle skip
  const handleSkip = () => {
    onClose();
  };

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      
      // Cmd/Ctrl + Enter to save
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        handleSave();
      }
      
      // Escape to skip
      if (e.key === 'Escape') {
        handleSkip();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, notes, focusQuality, productivity, tags, obstacles]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Session Complete</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Session Summary */}
          <div className="grid grid-cols-3 gap-4 p-4 rounded-lg bg-muted/50 border">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Task</p>
              <p className="font-semibold text-sm truncate">{taskName}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Duration</p>
              <p className="font-semibold text-sm">{Math.round(duration / 60)}m</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Pomodoros</p>
              <p className="font-semibold text-sm">{completedPomodoros}</p>
            </div>
          </div>

          {/* Focus Quality */}
          <div className="space-y-3">
            <label className="text-sm font-medium flex items-center gap-2">
              <Star className="h-4 w-4" />
              Focus Quality
            </label>
            <div className="flex items-center gap-3">
              {[1, 2, 3, 4, 5].map(rating => (
                <button
                  key={rating}
                  onClick={() => handleFocusQualityClick(rating)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleFocusQualityClick(rating);
                    }
                  }}
                  className="group focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-full transition-all"
                  aria-label={`Rate focus quality ${rating} out of 5`}
                  role="radio"
                  aria-checked={focusQuality === rating}
                  tabIndex={0}
                >
                  <div
                    className={`w-10 h-10 rounded-full border-2 transition-all ${
                      rating <= focusQuality
                        ? 'bg-foreground border-foreground scale-110'
                        : 'border-muted-foreground/30 hover:border-foreground/50 hover:scale-105'
                    }`}
                  />
                </button>
              ))}
              {focusQuality > 0 && (
                <span className="text-sm text-muted-foreground ml-2">
                  {focusQuality}/5
                </span>
              )}
            </div>
          </div>

          {/* Productivity Slider */}
          <div className="space-y-3">
            <label className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Productivity
            </label>
            <div className="space-y-2">
              <Slider
                value={productivity}
                onValueChange={setProductivity}
                max={100}
                step={5}
                className="w-full"
                aria-label="Productivity rating"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Low</span>
                <span className="font-medium text-foreground">{productivity[0]}%</span>
                <span>High</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium flex items-center gap-2">
                <Target className="h-4 w-4" />
                Session Notes
              </label>
              <span className="text-xs text-muted-foreground">
                {characterCount} characters
              </span>
            </div>
            
            {/* Quick Templates */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => applyTemplate('what-went-well')}
                className="text-xs px-2 py-1 rounded-md border bg-background hover:bg-muted transition-colors"
              >
                ✅ What went well
              </button>
              <button
                onClick={() => applyTemplate('challenges')}
                className="text-xs px-2 py-1 rounded-md border bg-background hover:bg-muted transition-colors"
              >
                ⚠️ Challenges
              </button>
              <button
                onClick={() => applyTemplate('insights')}
                className="text-xs px-2 py-1 rounded-md border bg-background hover:bg-muted transition-colors"
              >
                💡 Insights
              </button>
              <button
                onClick={() => applyTemplate('tomorrow')}
                className="text-xs px-2 py-1 rounded-md border bg-background hover:bg-muted transition-colors"
              >
                📅 Tomorrow
              </button>
              <button
                onClick={() => applyTemplate('full')}
                className="text-xs px-2 py-1 rounded-md border bg-background hover:bg-muted transition-colors"
              >
                📝 Full template
              </button>
            </div>

            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What did you accomplish? Any insights or learnings?"
              rows={6}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-y transition-all"
              aria-label="Session notes"
            />
          </div>

          {/* Tags */}
          <div className="space-y-3">
            <label className="text-sm font-medium flex items-center gap-2">
              <Tag className="h-4 w-4" />
              Tags
            </label>
            
            {/* Selected tags */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border bg-muted text-sm"
                  >
                    {tag}
                    <button
                      onClick={() => removeTag(tag)}
                      className="hover:text-destructive transition-colors"
                      aria-label={`Remove tag ${tag}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Tag input */}
            <div className="relative">
              <input
                type="text"
                value={tagInput}
                onChange={handleTagInputChange}
                onKeyPress={handleTagInputKeyPress}
                onFocus={() => setShowTagSuggestions(tagInput.length > 0)}
                onBlur={() => setTimeout(() => setShowTagSuggestions(false), 200)}
                placeholder="Add tags (press Enter)"
                className="w-full h-10 rounded-lg border border-input bg-background px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Add tags"
              />
              
              {/* Tag suggestions */}
              {showTagSuggestions && getTagSuggestions().length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 rounded-lg border bg-card shadow-lg z-10 max-h-40 overflow-y-auto">
                  {getTagSuggestions().map((tag, index) => (
                    <button
                      key={index}
                      onClick={() => addTag(tag)}
                      className="w-full px-4 py-2 text-sm text-left hover:bg-muted transition-colors"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Obstacles */}
          <div className="space-y-3">
            <label className="text-sm font-medium flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Obstacles (Optional)
            </label>
            <textarea
              value={obstacles}
              onChange={(e) => setObstacles(e.target.value)}
              placeholder="Any obstacles you encountered?"
              rows={3}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-y transition-all"
              aria-label="Obstacles"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            variant="outline"
            onClick={handleSkip}
            className="flex-1 sm:flex-none"
          >
            Skip
          </Button>
          <Button
            onClick={handleSave}
            className="flex-1 sm:flex-none"
          >
            <Check className="h-4 w-4 mr-2" />
            Save Session
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SessionCompletionModal;
