'use client';

import { useState, useRef, useEffect } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Mic, MicOff, Loader2, Volume2, User, Bot, Send, AlertCircle, MessageSquare, Headphones, Settings, Phone, Heart } from 'lucide-react';
import { voiceAgent } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';

interface Message {
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

type VoiceAgentMode = 'voice' | 'text' | 'hybrid';

export default function VoiceAgentPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [mode, setMode] = useState<VoiceAgentMode>('hybrid');
  const [retryCount, setRetryCount] = useState(0);
  const [lastError, setLastError] = useState<string | null>(null);
  const [isVoiceAvailable, setIsVoiceAvailable] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { toast } = useToast();

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Check voice availability on mount
  useEffect(() => {
    const checkVoiceAvailability = () => {
      try {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
          const testRecognition = new SpeechRecognition();
          setIsVoiceAvailable(true);
        } else {
          setIsVoiceAvailable(false);
          setMode('text');
        }
      } catch (error) {
        console.warn('Speech recognition not available:', error);
        setIsVoiceAvailable(false);
        setMode('text');
      }
    };

    checkVoiceAvailability();
  }, []);

  // Initialize browser SpeechSynthesis (free, no API cost)
  const speakText = (text: string) => {
    if (mode === 'text') return;
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    // Pick a good voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(
      (v) => v.lang.startsWith('en') && v.name.toLowerCase().includes('female')
    ) || voices.find((v) => v.lang.startsWith('en')) || voices[0];
    if (preferred) utterance.voice = preferred;
    window.speechSynthesis.speak(utterance);
  };

  // Preload voices
  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSendMessage = async (message: string) => {
    if (!message.trim()) return;

    const userMessage: Message = {
      role: 'user',
      content: message.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);
    setLastError(null);

    try {
      // Prepare conversation history for the API
      const history = messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const response = await voiceAgent({
        history,
        currentInput: message.trim()
      });

      const aiMessage: Message = {
        role: 'model',
        content: response.response || 'I\'m here to listen. How are you feeling?',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);

      // Use free browser TTS instead of Gemini TTS (saves 1 API call per message)
      if ((mode === 'voice' || mode === 'hybrid') && response.response) {
        speakText(response.response);
      }
    } catch (error) {
      console.error('Error with voice agent:', error);
      toast({
        variant: 'destructive',
        title: 'AI Agent Error',
        description: "I'm having trouble responding right now. Please try again.",
      });
      // Remove the user message if AI failed
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputText);
  };

  const retrySpeechRecognition = () => {
    if (retryCount < 2) {
      setRetryCount(prev => prev + 1);
      setTimeout(() => {
        toggleRecording();
      }, 2000);
    } else {
      toast({
        variant: 'destructive',
        title: 'Voice Input Unavailable',
        description: 'Speech recognition is not working after multiple attempts. Switched to text mode.',
      });
      setMode('text');
      setRetryCount(0);
    }
  };

  const toggleRecording = () => {
    if (mode === 'text') {
      toast({
        variant: 'destructive',
        title: 'Voice Not Available',
        description: 'Voice input is disabled. Use text input instead.',
      });
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          console.warn('Error stopping recognition:', e);
        }
      }
      setIsRecording(false);
      return;
    }

    setRetryCount(0);
    setLastError(null);

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (!SpeechRecognition) {
        throw new Error('Speech recognition not supported');
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 1;

      // Add timeout for speech recognition (30 seconds)
      const timeoutId = setTimeout(() => {
        if (recognition && isRecording) {
          try {
            recognition.stop();
          } catch (e) {
            console.warn('Error stopping recognition on timeout:', e);
          }
        }
      }, 30000);

      recognition.onresult = (event: any) => {
        try {
          const transcript = event.results[0][0].transcript;
          if (transcript && transcript.trim()) {
            setRetryCount(0);
            setLastError(null);
            handleSendMessage(transcript.trim());
          }
        } catch (error) {
          console.error('Error processing speech result:', error);
          setIsRecording(false);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsRecording(false);

        if (event.error === 'not-allowed') {
          toast({
            variant: 'destructive',
            title: 'Microphone Access Denied',
            description: 'Please allow microphone access to use voice input.',
          });
          setMode('text');
        } else if (event.error === 'network') {
          setLastError('network');
          if (retryCount < 2) {
            toast({
              variant: 'destructive',
              title: 'Connection Issue',
              description: `Speech recognition had a connection issue. Retrying... (${retryCount + 1}/3)`,
            });
            retrySpeechRecognition();
          } else {
            toast({
              variant: 'destructive',
              title: 'Connection Issue',
              description: 'Speech recognition is having connection problems. Switched to text mode.',
            });
            setMode('text');
          }
        } else if (event.error === 'no-speech') {
          return;
        } else if (event.error === 'aborted') {
          return;
        } else {
          toast({
            variant: 'destructive',
            title: 'Voice Input Error',
            description: `Voice recognition failed (${event.error}). Switched to text mode.`,
          });
          setMode('text');
        }
      };

      recognition.onend = () => {
        setIsRecording(false);
        if ((recognition as any)._timeoutId) {
          clearTimeout((recognition as any)._timeoutId);
        }
      };

      recognition.start();
      setIsRecording(true);
      recognitionRef.current = recognition;

    } catch (error) {
      console.error('Error starting speech recognition:', error);
      toast({
        variant: 'destructive',
        title: 'Voice Recognition Error',
        description: 'Could not start voice recognition. Switched to text mode.',
      });
      setMode('text');
    }
  };

  const getModeIcon = () => {
    switch (mode) {
      case 'voice': return <Headphones className="w-4 h-4" />;
      case 'text': return <MessageSquare className="w-4 h-4" />;
      case 'hybrid': return <Volume2 className="w-4 h-4" />;
    }
  };

  const getModeDescription = () => {
    switch (mode) {
      case 'voice': return 'Voice input with audio responses';
      case 'text': return 'Text input only';
      case 'hybrid': return 'Voice and text input with audio responses';
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <PageHeader breadcrumbs={[{ href: '/', label: 'Dashboard' }, { label: 'Voice Agent' }]} />

      <div className="flex-1 p-4 md:p-8 flex justify-center">
        <Card className="w-full max-w-4xl h-full flex flex-col">
          <CardHeader className="text-center border-b">
            <div className="flex items-center justify-center gap-3 mb-2">
              <div className="p-2 bg-primary/10 rounded-full">
                <Volume2 className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-2xl font-bold">Voice Agent</CardTitle>
            </div>
            <CardDescription className="text-base">
              A safe, private space to talk through your feelings
            </CardDescription>

            {/* Mode Selector */}
            <div className="flex items-center justify-center gap-2 mt-4">
              <Badge variant={mode === 'voice' ? 'default' : 'secondary'} className="cursor-pointer" onClick={() => setMode('voice')}>
                <Headphones className="w-3 h-3 mr-1" />
                Voice
              </Badge>
              <Badge variant={mode === 'hybrid' ? 'default' : 'secondary'} className="cursor-pointer" onClick={() => setMode('hybrid')}>
                <Volume2 className="w-3 h-3 mr-1" />
                Hybrid
              </Badge>
              <Badge variant={mode === 'text' ? 'default' : 'secondary'} className="cursor-pointer" onClick={() => setMode('text')}>
                <MessageSquare className="w-3 h-3 mr-1" />
                Text
              </Badge>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowSettings(!showSettings)}
                className="ml-2"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>

            {showSettings && (
              <div className="mt-4 p-3 bg-muted/50 rounded-lg text-sm">
                <p className="font-medium mb-1">Current Mode: {mode.charAt(0).toUpperCase() + mode.slice(1)}</p>
                <p className="text-muted-foreground">{getModeDescription()}</p>
                {!isVoiceAvailable && (
                  <p className="text-orange-600 mt-2">⚠️ Voice recognition not supported in this browser</p>
                )}
              </div>
            )}
          </CardHeader>

          <CardContent className="flex-1 flex flex-col p-0">
            {/* Error Alert */}
            {lastError && (
              <Alert className="m-4 mb-0 rounded-none border-x-0 border-t-0">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Connection Issue</AlertTitle>
                <AlertDescription>
                  Speech recognition had a connection issue. The system automatically switched to text mode for reliability.
                </AlertDescription>
              </Alert>
            )}

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="flex flex-col h-full items-center justify-center text-center text-muted-foreground">
                  <div className="p-4 bg-primary/5 rounded-full mb-4">
                    <Volume2 className="w-12 h-12 text-primary/60" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">Welcome to Voice Agent</h3>
                  <p className="max-w-md">
                    Start a conversation by typing a message or using voice input.
                    I'm here to listen and support you.
                  </p>
                </div>
              )}

              {messages.map((msg, index) => (
                <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                  {msg.role === 'model' && (
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                      <Bot size={16}/>
                    </div>
                  )}
                  <div className={`rounded-lg px-4 py-3 max-w-md shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-primary text-primary-foreground ml-12'
                      : 'bg-background border mr-12'
                  }`}>
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                    <p className="text-xs opacity-60 mt-2">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  {msg.role === 'user' && (
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center">
                      <User size={16}/>
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                    <Bot size={16}/>
                  </div>
                  <div className="rounded-lg px-4 py-3 bg-background border shadow-sm flex items-center gap-2 mr-12">
                    <Loader2 className="w-4 h-4 animate-spin"/>
                    <span className="text-sm text-muted-foreground">Thinking...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-4 border-t bg-muted/20">
            {/* Voice Controls */}
            {(mode === 'voice' || mode === 'hybrid') && isVoiceAvailable && (
              <div className="flex justify-center">
                <Button
                  onClick={toggleRecording}
                  size="lg"
                  className={`rounded-full w-16 h-16 transition-all duration-200 ${
                    isRecording
                      ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                      : 'bg-primary hover:bg-primary/90'
                  }`}
                  disabled={isLoading}
                >
                  {isRecording ? <MicOff size={24} /> : <Mic size={24} />}
                </Button>
              </div>
            )}

            {/* Text Input */}
            <form onSubmit={handleTextSubmit} className="w-full flex gap-2">
              <Input
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  mode === 'text'
                    ? "Type your message here..."
                    : "Type a message or use voice input..."
                }
                className="flex-1"
                disabled={isLoading}
              />
              <Button
                type="submit"
                size="lg"
                disabled={!inputText.trim() || isLoading}
              >
                <Send size={18} />
              </Button>
            </form>

            {/* Status */}
            <div className="text-center text-sm text-muted-foreground">
              {isRecording && <span className="text-red-500 font-medium">🎤 Listening...</span>}
              {isLoading && <span>🤔 Thinking...</span>}
              {!isRecording && !isLoading && (
                <span>
                  {mode === 'voice' && 'Tap the microphone to speak'}
                  {mode === 'hybrid' && 'Type or tap the microphone to speak'}
                  {mode === 'text' && 'Type your message above'}
                </span>
              )}
            </div>
          </CardFooter>
        </Card>

        {/* Crisis Help Panel */}
        <Card className="fixed bottom-4 left-4 w-64 border-red-500/50 bg-background/95 backdrop-blur shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-red-500" />
              <CardTitle className="text-base">Need Help?</CardTitle>
            </div>
            <CardDescription className="text-xs">
              If you&apos;re in crisis, help is available 24/7
            </CardDescription>
          </CardHeader>
          <CardContent className="pb-3">
            <Button 
              onClick={() => window.open('tel:9152987821', '_self')}
              className="w-full bg-red-500 hover:bg-red-600"
              size="sm"
            >
              <Phone className="mr-2 h-4 w-4" />
              Call 988
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}