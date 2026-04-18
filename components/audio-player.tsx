"use client"

import * as React from "react"
import { 
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, 
  Shuffle, Repeat, ListMusic, SearchIcon, MoreVertical, Menu, X 
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { ScrollArea } from "@/components/ui/scroll-area"

interface Track {
  id: number
  title: string
  artist: string
  album: string
  duration: number
  cover: string
}

const sampleTracks: Track[] =[
  { id: 1, title: "Midnight Dreams", artist: "Luna Echo", album: "Starlight Sessions", duration: 234, cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&h=300&fit=crop" },
  { id: 2, title: "Electric Pulse", artist: "Neon Waves", album: "Digital Horizons", duration: 198, cover: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop" },
  { id: 3, title: "Ocean Breeze", artist: "Coastal Sounds", album: "Tidal Rhythms", duration: 267, cover: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300&h=300&fit=crop" },
  { id: 4, title: "Urban Nights", artist: "City Lights", album: "Metropolitan", duration: 312, cover: "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=300&h=300&fit=crop" },
  { id: 5, title: "Forest Walk", artist: "Nature Sounds", album: "Wilderness", duration: 189, cover: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300&h=300&fit=crop" },
  { id: 6, title: "Cosmic Journey", artist: "Space Travelers", album: "Beyond Stars", duration: 276, cover: "https://images.unsplash.com/photo-1504898770365-14faca6a7320?w=300&h=300&fit=crop" },
  { id: 7, title: "Jazz Cafe", artist: "Smooth Ensemble", album: "Evening Notes", duration: 243, cover: "https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=300&h=300&fit=crop" },
  { id: 8, title: "Summer Vibes", artist: "Beach House", album: "Golden Hour", duration: 228, cover: "https://images.unsplash.com/photo-1485579149621-3123dd979885?w=300&h=300&fit=crop" },
]

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, "0")}`
}

export function AudioPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = React.useState(0)
  const [isPlaying, setIsPlaying] = React.useState(false)
  const[currentTime, setCurrentTime] = React.useState(0)
  const [volume, setVolume] = React.useState([75])
  const [isMuted, setIsMuted] = React.useState(false)
  const [isShuffled, setIsShuffled] = React.useState(false)
  const[repeatMode, setRepeatMode] = React.useState<"off" | "all" | "one">("off")
  const [showPlaylist, setShowPlaylist] = React.useState(false) // Default false for mobile

  // Added States for Fixes
  const [enableDynamicBg, setEnableDynamicBg] = React.useState(true)
  const [searchQuery, setSearchQuery] = React.useState("")
  const[showSearchResults, setShowSearchResults] = React.useState(false)
  
  const currentTrack = sampleTracks[currentTrackIndex]
  const progressPercent = (currentTime / currentTrack.duration) * 100

  // FIX 1: Upgrades Image Quality to 1080p
  const getHighResImage = (url: string) => {
    if (!url) return url
    // If using Unsplash samples:
    if (url.includes('unsplash.com')) return url.replace(/w=\d+/, 'w=1080').replace(/h=\d+/, 'h=1080')
    // If using YouTube Music API later:
    return url.replace(/=w\d+-h\d+/, "=w1080-h1080").replace(/-s\d+-/, "-s1080-")
  }

  React.useEffect(() => {
    let interval: NodeJS.Timeout
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= currentTrack.duration) {
            handleNext()
            return 0
          }
          return prev + 1
        })
      }, 1000)
    }
    return () => clearInterval(interval)
  },[isPlaying, currentTrack.duration])

  const handlePlayPause = () => setIsPlaying(!isPlaying)

  const handlePrevious = () => {
    if (currentTime > 3) {
      setCurrentTime(0)
    } else {
      setCurrentTrackIndex((prev) => (prev === 0 ? sampleTracks.length - 1 : prev - 1))
      setCurrentTime(0)
    }
  }

  const handleNext = () => {
    if (isShuffled) {
      const randomIndex = Math.floor(Math.random() * sampleTracks.length)
      setCurrentTrackIndex(randomIndex)
    } else if (repeatMode === "one") {
      setCurrentTime(0)
    } else {
      setCurrentTrackIndex((prev) => (prev === sampleTracks.length - 1 ? 0 : prev + 1))
    }
    setCurrentTime(0)
  }

  const handleProgressChange = (value: number[]) => {
    const newTime = (value[0] / 100) * currentTrack.duration
    setCurrentTime(newTime)
  }

  const handleVolumeChange = (value: number[]) => {
    setVolume(value)
    setIsMuted(value[0] === 0)
  }

  const toggleMute = () => setIsMuted(!isMuted)

  const cycleRepeatMode = () => {
    setRepeatMode((prev) => {
      if (prev === "off") return "all"
      if (prev === "all") return "one"
      return "off"
    })
  }

  const handleTrackSelect = (index: number) => {
    setCurrentTrackIndex(index)
    setCurrentTime(0)
    setIsPlaying(true)
    if(window.innerWidth < 1024) setShowPlaylist(false) // Close playlist on mobile select
  }

  return (
    // FIX 2: Added overflow-hidden to root so the playlist panel scrolls internally
    <div className="flex h-screen w-full flex-col bg-background relative overflow-hidden text-foreground">
      
      {/* FIX 5: Dynamic Material Design 3 Background */}
      {enableDynamicBg && (
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <style>{`
            @keyframes float1 { 0%, 100% { transform: translate(0, 0) scale(1); } 50% { transform: translate(30px, -40px) scale(1.1); } }
            @keyframes float2 { 0%, 100% { transform: translate(0, 0) scale(1); } 50% { transform: translate(-40px, 30px) scale(0.9); } }
            @keyframes float3 { 0%, 100% { transform: translate(0, 0) scale(1); } 50% { transform: translate(40px, 40px) scale(1.05); } }
          `}</style>
          <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary/10 rounded-[100px] mix-blend-multiply blur-[80px]" style={{ animation: 'float1 12s infinite ease-in-out' }} />
          <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-secondary/10 rounded-full mix-blend-multiply blur-[100px]" style={{ animation: 'float2 15s infinite ease-in-out' }} />
          <div className="absolute top-[20%] left-[40%] w-[400px] h-[400px] bg-accent/10 rounded-[80px] mix-blend-multiply blur-[90px]" style={{ animation: 'float3 10s infinite ease-in-out' }} />
        </div>
      )}

      {/* HEADER WITH SEARCH & FIXES */}
      <header className="relative z-50 flex items-center justify-between p-4 border-b shrink-0 bg-background/60 backdrop-blur-md">
        <div className="flex items-center gap-2">
          {/* FIX 4: Rename to Ganvo Music */}
          <h1 className="text-xl font-bold tracking-tight">Ganvo Music</h1>
        </div>

        {/* FIX 3A: Search Bar (Mobile Pancaked Fix via min-w & flex-shrink-0) */}
        <div className="relative w-full max-w-md flex-shrink-0 min-w-[150px] md:min-w-[300px] mx-4">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
          <input 
            type="text"
            placeholder="Search..." 
            className="w-full pl-9 pr-4 py-2 border rounded-full bg-background/80 focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setShowSearchResults(e.target.value.length > 0)
            }}
          />

          {/* FIX 6: View All Button Clicks Through Fix */}
          {showSearchResults && (
            <div className="absolute top-full mt-2 w-full bg-background border rounded-md shadow-xl z-[100] pointer-events-auto flex flex-col">
              <div className="max-h-64 overflow-y-auto p-2">
                <div className="p-2 hover:bg-muted cursor-pointer rounded text-sm font-medium">Song Result 1</div>
                <div className="p-2 hover:bg-muted cursor-pointer rounded text-sm font-medium">Song Result 2</div>
              </div>
              <div className="p-2 border-t bg-background relative z-[101]">
                <button 
                  className="w-full text-center py-2 hover:bg-muted font-medium cursor-pointer pointer-events-auto rounded transition-colors text-sm"
                  onClick={() => console.log("View all clicked!")}
                >
                  View all search results
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* FIX 5: 3 Dots Dropdown with Settings */}
          <div className="relative group">
            <Button variant="ghost" size="icon" className="rounded-full transition-colors">
              <MoreVertical className="h-5 w-5" />
            </Button>
            <div className="absolute right-0 mt-2 w-56 bg-background border rounded-md shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-[60]">
              <button 
                className="w-full text-left px-4 py-3 hover:bg-muted text-sm font-medium transition-colors"
                onClick={() => setEnableDynamicBg(!enableDynamicBg)}
              >
                {enableDynamicBg ? "Disable" : "Enable"} Dynamic Background
              </button>
            </div>
          </div>
          
          {/* Mobile Menu Button for Playlist */}
          <Button 
            variant="ghost" 
            size="icon" 
            className="lg:hidden rounded-full transition-colors"
            onClick={() => setShowPlaylist(!showPlaylist)}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Main Player & Playlist Wrapper */}
      <div className="flex flex-1 overflow-hidden relative lg:flex-row flex-col z-10">
        
        {/* MAIN PLAYER AREA (Left Side) */}
        <div className="flex flex-1 flex-col items-center justify-center p-6 lg:p-12 overflow-y-auto">
          {/* Album Art */}
          <div className="relative mb-8 aspect-square w-full max-w-sm overflow-hidden rounded-2xl shadow-2xl">
            <img
              src={getHighResImage(currentTrack.cover)} // Applies Fix 1
              alt={`${currentTrack.album} cover`}
              className={cn(
                "h-full w-full object-cover transition-transform duration-700",
                isPlaying && "scale-105"
              )}
              crossOrigin="anonymous"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
          </div>

          {/* Track Info */}
          <div className="mb-6 text-center">
            <h2 className="text-balance text-2xl font-semibold text-foreground lg:text-3xl">
              {currentTrack.title}
            </h2>
            <p className="mt-1 text-muted-foreground">{currentTrack.artist}</p>
            <p className="text-sm text-muted-foreground/70">{currentTrack.album}</p>
          </div>

          {/* Progress Bar */}
          <div className="mb-6 w-full max-w-md">
            <Slider
              value={[progressPercent]}
              onValueChange={handleProgressChange}
              max={100}
              step={0.1}
              className="cursor-pointer"
            />
            <div className="mt-2 flex justify-between text-xs text-muted-foreground">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(currentTrack.duration)}</span>
            </div>
          </div>

          {/* Main Controls */}
          <div className="mb-8 flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setIsShuffled(!isShuffled)} className={cn("text-muted-foreground transition-colors hover:text-foreground", isShuffled && "text-primary")}>
              <Shuffle className="size-5" />
              <span className="sr-only">Shuffle</span>
            </Button>

            <Button variant="ghost" size="icon" onClick={handlePrevious} className="text-foreground hover:scale-105 transition-transform h-12 w-12">
              <SkipBack className="size-6" />
              <span className="sr-only">Previous track</span>
            </Button>

            <Button size="icon" onClick={handlePlayPause} className="size-16 rounded-full bg-primary text-primary-foreground shadow-lg transition-all hover:scale-105 hover:bg-primary/90 hover:shadow-primary/25">
              {isPlaying ? <Pause className="size-8" /> : <Play className="ml-1 size-8" />}
              <span className="sr-only">{isPlaying ? "Pause" : "Play"}</span>
            </Button>

            <Button variant="ghost" size="icon" onClick={handleNext} className="text-foreground hover:scale-105 transition-transform h-12 w-12">
              <SkipForward className="size-6" />
              <span className="sr-only">Next track</span>
            </Button>

            <Button variant="ghost" size="icon" onClick={cycleRepeatMode} className={cn("relative text-muted-foreground transition-colors hover:text-foreground", repeatMode !== "off" && "text-primary")}>
              <Repeat className="size-5" />
              {repeatMode === "one" && <span className="absolute -right-0.5 -top-0.5 text-[10px] font-bold text-primary">1</span>}
              <span className="sr-only">Repeat mode: {repeatMode}</span>
            </Button>
          </div>

          {/* Volume Control */}
          <div className="flex w-full max-w-xs items-center gap-3">
            <Button variant="ghost" size="icon" onClick={toggleMute} className="shrink-0 text-muted-foreground hover:text-foreground h-8 w-8">
              {isMuted || volume[0] === 0 ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
              <span className="sr-only">{isMuted ? "Unmute" : "Mute"}</span>
            </Button>
            <Slider value={isMuted ? [0] : volume} onValueChange={handleVolumeChange} max={100} step={1} className="cursor-pointer" />
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setShowPlaylist(!showPlaylist)} 
              className={cn("shrink-0 text-muted-foreground transition-colors hover:text-foreground lg:hidden h-8 w-8", showPlaylist && "text-primary")}
            >
              <ListMusic className="size-5" />
              <span className="sr-only">Toggle playlist</span>
            </Button>
          </div>
        </div>

        {/* PLAYLIST / LYRICS PANEL (Right Side) */}
        {/* FIX 3B: Mobile Panel Fix - Opens as a full overlay instead of squishing */}
        <div
          className={cn(
            "border-l border-border bg-background/95 backdrop-blur-md transition-all duration-300 flex flex-col",
            showPlaylist ? "fixed inset-0 z-50 lg:relative lg:z-auto lg:w-96 lg:flex" : "hidden lg:flex lg:w-96"
          )}
        >
          <div className="flex items-center justify-between border-b border-border p-4 shrink-0">
            <div>
              <h3 className="font-semibold text-foreground">Playlist / Lyrics</h3>
              <span className="text-sm text-muted-foreground">{sampleTracks.length} tracks</span>
            </div>
            {/* Close Button for Mobile Overlay */}
            <Button variant="ghost" size="icon" className="lg:hidden rounded-full hover:bg-muted" onClick={() => setShowPlaylist(false)}>
              <X className="size-5" />
            </Button>
          </div>
          
          <ScrollArea className="flex-1 w-full">
            <div className="p-2 space-y-1">
              {sampleTracks.map((track, index) => (
                <button
                  key={track.id}
                  onClick={() => handleTrackSelect(index)}
                  className={cn(
                    "group flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors hover:bg-secondary/50",
                    currentTrackIndex === index && "bg-secondary"
                  )}
                >
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-md">
                    <img
                      src={getHighResImage(track.cover)} // Applies Fix 1 here too
                      alt={track.album}
                      className="size-full object-cover"
                      crossOrigin="anonymous"
                    />
                    {currentTrackIndex === index && isPlaying && (
                      <div className="absolute inset-0 flex items-center justify-center bg-background/60">
                        <div className="flex items-end gap-0.5">
                          <span className="h-3 w-1 animate-pulse rounded-full bg-primary" style={{ animationDelay: "0ms" }} />
                          <span className="h-4 w-1 animate-pulse rounded-full bg-primary" style={{ animationDelay: "150ms" }} />
                          <span className="h-2 w-1 animate-pulse rounded-full bg-primary" style={{ animationDelay: "300ms" }} />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={cn("truncate text-sm font-medium", currentTrackIndex === index ? "text-primary" : "text-foreground group-hover:text-foreground")}>
                      {track.title}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{track.artist}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatTime(track.duration)}</span>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>

      </div>
    </div>
  )
}
