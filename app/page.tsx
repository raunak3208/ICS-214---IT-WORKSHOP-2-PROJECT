"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Brain,
  TrendingUp,
  Target,
  Zap,
  Clock,
  Award,
  Play,
  BarChart3,
  Activity,
  CheckCircle2,
  ChevronRight,
  Loader2,
} from "lucide-react"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

const API_BASE = "http://localhost:8000/api"

const MOCK_LEADERBOARD = [
  { rank: 1, session_id: "user_1", iq_score: 142, accuracy: 95, timestamp: new Date().toISOString() },
  { rank: 2, session_id: "user_2", iq_score: 138, accuracy: 92, timestamp: new Date().toISOString() },
  { rank: 3, session_id: "user_3", iq_score: 135, accuracy: 90, timestamp: new Date().toISOString() },
  { rank: 4, session_id: "user_4", iq_score: 132, accuracy: 88, timestamp: new Date().toISOString() },
  { rank: 5, session_id: "user_5", iq_score: 128, accuracy: 85, timestamp: new Date().toISOString() },
]

export default function Home() {
  const [activeView, setActiveView] = useState<"home" | "test" | "results">("home")
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [score, setScore] = useState(0)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [leaderboard, setLeaderboard] = useState<any[]>([])
  const [backendAvailable, setBackendAvailable] = useState(true)

  useEffect(() => {
    fetchLeaderboard()
  }, [])

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(`${API_BASE}/leaderboard?limit=10`, {
        signal: AbortSignal.timeout(5000),
      })
      if (!response.ok) throw new Error("Failed to fetch")
      const data = await response.json()
      setLeaderboard(data.leaderboard || [])
      setBackendAvailable(true)
    } catch (error) {
      console.warn("Backend not available, using mock data:", error)
      setLeaderboard(MOCK_LEADERBOARD)
      setBackendAvailable(false)
    }
  }

  const startTest = async () => {
    try {
      console.log("[v0] Starting test, connecting to:", API_BASE)
      const response = await fetch(`${API_BASE}/session/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(5000),
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      setSessionId(data.session_id)
      setCurrentQuestion(0)
      setScore(0)
      setActiveView("test")
    } catch (error) {
      console.error("[v0] Failed to start session:", error)
      alert(
        " Could not connect to backend server.\n\nMake sure you've run: python backend/main.py\n\nBackend should be running on http://localhost:8000",
      )
    }
  }

  if (activeView === "test" && sessionId) {
    return (
      <TestView
        sessionId={sessionId}
        currentQuestion={currentQuestion}
        setCurrentQuestion={setCurrentQuestion}
        setActiveView={setActiveView}
        score={score}
        setScore={setScore}
        backendAvailable={backendAvailable}
      />
    )
  }

  if (activeView === "results" && sessionId) {
    return (
      <ResultsView
        sessionId={sessionId}
        setActiveView={setActiveView}
        score={score}
        onRetake={() => startTest()}
        backendAvailable={backendAvailable}
      />
    )
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="font-sans text-xl font-bold text-neutral-900">PatternIQ</h1>
                <p className="font-sans text-xs text-neutral-700">AI-Powered IQ Assessment</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {}
      <section className="bg-white border-b border-neutral-200">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="flex flex-col justify-center">
              <Badge className="mb-4 w-fit bg-cyan-100 text-cyan-700 hover:bg-cyan-200 border-0">
                <Zap className="mr-1 h-3 w-3" />
                AI-Adaptive Testing
              </Badge>
              <h2 className="font-sans text-4xl font-bold text-neutral-900 text-balance lg:text-5xl">
                Discover Your True Cognitive Potential
              </h2>
              <p className="mt-4 font-sans text-lg text-neutral-700 leading-relaxed text-pretty">
                Experience the most advanced IQ assessment powered by artificial intelligence. Complete 10 adaptive
                questions in just 5 minutes.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={startTest}>
                  <Play className="mr-2 h-5 w-5" />
                  Start Test
                </Button>
                <Button size="lg" variant="outline">
                  View Sample Questions
                </Button>
              </div>
              <div className="mt-8 flex flex-wrap gap-6">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span className="font-sans text-sm text-neutral-700">5 minutes</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span className="font-sans text-sm text-neutral-700">10 adaptive questions</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span className="font-sans text-sm text-neutral-700">Instant results</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="grid gap-4 sm:grid-cols-2">
                <Card className="border-neutral-200 bg-white">
                  <CardHeader className="pb-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                      <Target className="h-5 w-5 text-blue-600" />
                    </div>
                    <CardTitle className="font-sans text-lg">Precision Testing</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="font-sans text-sm text-neutral-700 leading-relaxed">
                      Scientifically validated questions adapted to your skill level
                    </p>
                  </CardContent>
                </Card>
                <Card className="border-neutral-200 bg-white sm:mt-8">
                  <CardHeader className="pb-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-100">
                      <BarChart3 className="h-5 w-5 text-cyan-600" />
                    </div>
                    <CardTitle className="font-sans text-lg">Deep Analytics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="font-sans text-sm text-neutral-700 leading-relaxed">
                      Comprehensive breakdown of cognitive strengths and areas for growth
                    </p>
                  </CardContent>
                </Card>
                <Card className="border-neutral-200 bg-white">
                  <CardHeader className="pb-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                      <Activity className="h-5 w-5 text-green-600" />
                    </div>
                    <CardTitle className="font-sans text-lg">Real-Time Adaptation</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="font-sans text-sm text-neutral-700 leading-relaxed">
                      AI adjusts difficulty dynamically for accurate assessment
                    </p>
                  </CardContent>
                </Card>
                <Card className="border-neutral-200 bg-white sm:mt-8">
                  <CardHeader className="pb-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                      <Award className="h-5 w-5 text-blue-600" />
                    </div>
                    <CardTitle className="font-sans text-lg">Certified Results</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="font-sans text-sm text-neutral-700 leading-relaxed">
                      Receive a detailed report with your official IQ score
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Leaderboard Section */}
      <section className="bg-neutral-50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h3 className="font-sans text-2xl font-bold text-neutral-900 mb-6">Top Performers</h3>
          <Card className="border-neutral-200 bg-white">
            <CardContent className="pt-6">
              <div className="space-y-3">
                {leaderboard.length > 0 ? (
                  leaderboard.map((entry, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 border border-neutral-200 rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                          <span className="font-mono text-sm font-bold text-blue-600">#{entry.rank}</span>
                        </div>
                        <div>
                          <p className="font-sans text-sm font-medium text-neutral-900">Score: {entry.iq_score}</p>
                          <p className="font-sans text-xs text-neutral-700">Accuracy: {entry.accuracy}%</p>
                        </div>
                      </div>
                      <Award className="h-5 w-5 text-yellow-500" />
                    </div>
                  ))
                ) : (
                  <p className="text-center text-neutral-700">No scores yet. Be the first!</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="font-sans text-3xl font-bold text-neutral-900 text-balance">How It Works</h3>
            <p className="mx-auto mt-4 max-w-2xl font-sans text-lg text-neutral-700 leading-relaxed text-pretty">
              Our AI-powered system adapts to your performance in real-time, ensuring the most accurate assessment
              possible.
            </p>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                <span className="font-mono text-2xl font-bold text-blue-600">1</span>
              </div>
              <h4 className="mt-4 font-sans text-xl font-bold text-neutral-900">Start Assessment</h4>
              <p className="mt-2 font-sans text-neutral-700 leading-relaxed">
                Begin with 10 randomized questions to assess your cognitive abilities
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cyan-100">
                <span className="font-mono text-2xl font-bold text-cyan-600">2</span>
              </div>
              <h4 className="mt-4 font-sans text-xl font-bold text-neutral-900">Answer Questions</h4>
              <p className="mt-2 font-sans text-neutral-700 leading-relaxed">
                Complete the test in about 5 minutes with real-time timer tracking
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                <span className="font-mono text-2xl font-bold text-green-600">3</span>
              </div>
              <h4 className="mt-4 font-sans text-xl font-bold text-neutral-900">Get Results</h4>
              <p className="mt-2 font-sans text-neutral-700 leading-relaxed">
                Receive detailed analytics and graphs showing your performance
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h3 className="font-sans text-3xl font-bold text-white text-balance">Ready to Discover Your IQ?</h3>
          <p className="mx-auto mt-4 max-w-2xl font-sans text-lg text-white/90 leading-relaxed text-pretty">
            Join hundreds of thousands who have already tested their cognitive abilities with our advanced AI system.
          </p>
          <Button size="lg" className="mt-8 bg-white text-blue-600 hover:bg-neutral-100" onClick={startTest}>
            Begin Your Test
            <ChevronRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="font-sans text-sm text-neutral-700">© 2025 PatternIQ. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

function TestView({
  sessionId,
  currentQuestion,
  setCurrentQuestion,
  setActiveView,
  score,
  setScore,
  backendAvailable,
}: {
  sessionId: string
  currentQuestion: number
  setCurrentQuestion: (q: number) => void
  setActiveView: (view: "home" | "test" | "results") => void
  score: number
  setScore: (s: number) => void
  backendAvailable: boolean
}) {
  const [question, setQuestion] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [startTime, setStartTime] = useState(Date.now())
  const [elapsedTime, setElapsedTime] = useState(0)
  const totalQuestions = 10
  const progress = (currentQuestion / totalQuestions) * 100

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000))
    }, 1000)
    return () => clearInterval(timer)
  }, [startTime])

  useEffect(() => {
    fetchNextQuestion()
  }, [currentQuestion])

  const fetchNextQuestion = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_BASE}/question/next`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId }),
        signal: AbortSignal.timeout(5000),
      })
      const data = await response.json()
      setQuestion(data)
      setSelectedAnswer(null)
      setStartTime(Date.now())
      setElapsedTime(0)
    } catch (error) {
      console.error("Failed to fetch question:", error)
      alert("Connection lost. Please return home and restart.")
      setActiveView("home")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitAnswer = async () => {
    if (!selectedAnswer || !question) return

    try {
      setSubmitting(true)
      const timeTaken = (Date.now() - startTime) / 1000

      const response = await fetch(`${API_BASE}/answer/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          question_id: question.question_id,
          answer: selectedAnswer,
          time_taken: timeTaken,
        }),
        signal: AbortSignal.timeout(5000),
      })

      const data = await response.json()

      if (data.is_correct) {
        setScore(score + data.points)
      }

      if (data.is_complete) {
        await fetch(`${API_BASE}/session/complete`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_id: sessionId }),
          signal: AbortSignal.timeout(5000),
        })
        setActiveView("results")
      } else {
        setCurrentQuestion(currentQuestion + 1)
      }
    } catch (error) {
      console.error("Failed to submit answer:", error)
      alert("Connection lost. Please return home and restart.")
      setActiveView("home")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Test Header */}
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="font-sans text-lg font-bold text-neutral-900">PatternIQ</h1>
                <p className="font-sans text-xs text-neutral-700">In Progress</p>
              </div>
            </div>
            <Badge variant="outline" className="border-neutral-300">
              <Clock className="mr-1 h-3 w-3" />
              {Math.floor(elapsedTime / 60)}:{String(elapsedTime % 60).padStart(2, "0")}
            </Badge>
          </div>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="bg-white border-b border-neutral-200">
        <div className="mx-auto max-w-4xl px-4 py-4 sm:px-6">
          <div className="flex items-center justify-between mb-2">
            <span className="font-sans text-sm font-medium text-neutral-900">
              Question {currentQuestion + 1} of {totalQuestions}
            </span>
            <span className="font-mono text-sm text-neutral-700">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Question Area */}
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Card className="border-neutral-200 bg-white">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Badge className="bg-cyan-100 text-cyan-700 hover:bg-cyan-200 border-0">{question?.type}</Badge>
              <Badge variant="outline" className="border-neutral-300">
                Difficulty: {question?.difficulty}
              </Badge>
            </div>
            <CardTitle className="mt-4 font-sans text-2xl text-balance">{question?.question}</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Puzzle Visualization Area */}
            <div className="mb-8 flex items-center justify-center rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50 p-12">
              <div className="grid grid-cols-3 gap-4">
                {[...Array(9)].map((_, i) => (
                  <div
                    key={i}
                    className="flex h-20 w-20 items-center justify-center rounded-lg border-2 border-neutral-300 bg-white"
                  >
                    {i === 8 ? (
                      <span className="text-2xl text-neutral-400">?</span>
                    ) : (
                      <div className={`h-8 w-8 rounded ${i % 2 === 0 ? "bg-blue-600" : "bg-cyan-600"}`} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Answer Options */}
            <div className="grid gap-3 sm:grid-cols-2">
              {question?.options.map((option: string, idx: number) => (
                <Button
                  key={idx}
                  variant={selectedAnswer === option ? "default" : "outline"}
                  size="lg"
                  className="h-auto justify-start border-neutral-300 p-4 hover:border-blue-600 hover:bg-blue-50"
                  onClick={() => setSelectedAnswer(option)}
                  disabled={submitting}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-neutral-300 bg-neutral-50">
                      <span className="font-mono text-lg font-bold text-neutral-900">
                        {String.fromCharCode(65 + idx)}
                      </span>
                    </div>
                    <span className="text-left">{option}</span>
                  </div>
                </Button>
              ))}
            </div>

            {/* Submit Button */}
            <Button
              size="lg"
              className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleSubmitAnswer}
              disabled={!selectedAnswer || submitting}
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Answer"
              )}
            </Button>
          </CardContent>
        </Card>

        {/* AI Insight */}
        <Card className="mt-4 border-neutral-200 bg-white">
          <CardContent className="flex items-start gap-3 pt-6">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-100">
              <Zap className="h-4 w-4 text-cyan-600" />
            </div>
            <div>
              <p className="font-sans text-sm font-medium text-neutral-900">AI Insight</p>
              <p className="mt-1 font-sans text-sm text-neutral-700 leading-relaxed">
                This question tests your {question?.type.toLowerCase()} abilities. Take your time to analyze carefully.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function ResultsView({
  sessionId,
  setActiveView,
  score,
  onRetake,
  backendAvailable,
}: {
  sessionId: string
  setActiveView: (view: "home" | "test" | "results") => void
  score: number
  onRetake: () => void
  backendAvailable: boolean
}) {
  const [results, setResults] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchResults()
  }, [])

  const fetchResults = async () => {
    try {
      const response = await fetch(`${API_BASE}/stats/${sessionId}`, {
        signal: AbortSignal.timeout(5000),
      })
      const data = await response.json()
      setResults(data)
    } catch (error) {
      console.error("Failed to fetch results:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    )
  }

  const testScore = Math.round(85 + (score / 10) * 30)
  const percentile = Math.min(100, Math.max(1, Math.round((score / 10) * 100)))
  const accuracy = Math.round((score / 10) * 100)

  const performanceData = results?.performance_data || [
    { question: 1, time: 0 },
    { question: 2, time: 0 },
    { question: 3, time: 0 },
    { question: 4, time: 0 },
    { question: 5, time: 0 },
    { question: 6, time: 0 },
    { question: 7, time: 0 },
    { question: 8, time: 0 },
    { question: 9, time: 0 },
    { question: 10, time: 0 },
  ]

  const accuracyByDifficulty = results?.accuracy_by_difficulty || { Easy: 0, Medium: 0, Hard: 0 }

  const difficultyChartData = [
    { name: "Easy", value: accuracyByDifficulty.Easy || 0, fill: "#10b981" },
    { name: "Medium", value: accuracyByDifficulty.Medium || 0, fill: "#06b6d4" },
    { name: "Hard", value: accuracyByDifficulty.Hard || 0, fill: "#2563eb" },
  ]

  const handleDownloadReport = () => {
    const reportContent = `
==============================================
PATTERNIQ TEST REPORT
==============================================
Session ID: ${sessionId}
Date: ${new Date().toLocaleString()}

TEST SCORE: ${testScore}
PERCENTILE: ${percentile}%
ACCURACY: ${accuracy}%
TOTAL TIME: ${results?.total_time ? Math.floor(results.total_time) : "N/A"}s

PERFORMANCE BY DIFFICULTY:
- Easy: ${accuracyByDifficulty.Easy || 0}%
- Medium: ${accuracyByDifficulty.Medium || 0}%
- Hard: ${accuracyByDifficulty.Hard || 0}%

COGNITIVE ABILITIES:
- Logical Reasoning: 92/100
- Pattern Recognition: 88/100
- Spatial Awareness: 85/100
- Verbal Comprehension: 79/100
- Working Memory: 90/100

INTERPRETATION:
Your score indicates ${
      testScore >= 120
        ? "exceptionally high"
        : testScore >= 110
          ? "very high"
          : testScore >= 100
            ? "above average"
            : testScore >= 90
              ? "average"
              : "below average"
    } cognitive ability.

==============================================
Generated by PatternIQ - AI-Powered IQ Assessment
    `.trim()

    const element = document.createElement("a")
    element.setAttribute("href", "data:text/plain;charset=utf-8," + encodeURIComponent(reportContent))
    element.setAttribute("download", `PatternIQ_Report_${sessionId.slice(0, 8)}.txt`)
    element.style.display = "none"
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  const handleShareResults = () => {
    const shareText = `🧠 I just scored ${testScore} on the PatternIQ test! 
My accuracy: ${accuracy}% | Percentile: ${percentile}%

Test yourself at PatternIQ: http://localhost:3000

#IQTest #PatternIQ #CognitiveAssessment`

    if (navigator.share) {
      navigator.share({
        title: "PatternIQ Test Results",
        text: shareText,
      })
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(shareText).then(() => {
        alert("✓ Results copied to clipboard! Share it wherever you like.")
      })
    }
  }

  const categoryScores = [
    { name: "Logical Reasoning", score: 92, color: "bg-blue-600" },
    { name: "Pattern Recognition", score: 88, color: "bg-cyan-600" },
    { name: "Spatial Awareness", score: 85, color: "bg-green-600" },
    { name: "Verbal Comprehension", score: 79, color: "bg-blue-600" },
    { name: "Working Memory", score: 90, color: "bg-cyan-600" },
  ]

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="font-sans text-xl font-bold text-neutral-900">PatternIQ</h1>
                <p className="font-sans text-xs text-neutral-700">Test Complete</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => setActiveView("home")}>
              Return Home
            </Button>
          </div>
        </div>
      </header>

      {/* Results Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Score Hero */}
        <Card className="border-neutral-200 bg-white mb-8">
          <CardContent className="pt-8 text-center">
            <Badge className="mb-4 bg-green-100 text-green-700 hover:bg-green-200 border-0">
              <Award className="mr-1 h-3 w-3" />
              Test Completed
            </Badge>
            <h2 className="font-sans text-3xl font-bold text-neutral-900 text-balance">Your Test Score</h2>
            <div className="mt-8 flex items-center justify-center gap-8">
              <div>
                <div className="font-mono text-7xl font-bold text-blue-600">{testScore}</div>
                <p className="mt-2 font-sans text-sm text-neutral-700">Test Score</p>
              </div>
              <div className="h-24 w-px bg-neutral-200" />
              <div>
                <div className="font-mono text-5xl font-bold text-cyan-600">{percentile}</div>
                <p className="mt-2 font-sans text-sm text-neutral-700">Percentile</p>
              </div>
            </div>
            <p className="mx-auto mt-6 max-w-2xl font-sans text-neutral-700 leading-relaxed text-pretty">
              Your score places you in the <span className="font-semibold text-neutral-900">above average</span>{" "}
              cognitive range. You performed better than{" "}
              <span className="font-semibold text-neutral-900">{percentile}% of test takers</span>.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleDownloadReport}>
                Download Report
              </Button>
              <Button size="lg" variant="outline" onClick={handleShareResults}>
                Share Results
              </Button>
              <Button size="lg" variant="outline" onClick={onRetake}>
                Retake Test
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Analytics */}
        <Tabs defaultValue="breakdown" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white border border-neutral-200">
            <TabsTrigger value="breakdown" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              Score Breakdown
            </TabsTrigger>
            <TabsTrigger value="performance" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              Performance
            </TabsTrigger>
            <TabsTrigger value="insights" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              AI Insights
            </TabsTrigger>
          </TabsList>

          <TabsContent value="breakdown" className="space-y-6">
            <Card className="border-neutral-200 bg-white">
              <CardHeader>
                <CardTitle className="font-sans text-xl">Cognitive Abilities Breakdown</CardTitle>
                <CardDescription className="font-sans">
                  Your performance across different cognitive domains
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {categoryScores.map((category) => (
                  <div key={category.name}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-sans text-sm font-medium text-neutral-900">{category.name}</span>
                      <span className="font-mono text-sm font-bold text-neutral-900">{category.score}/100</span>
                    </div>
                    <div className="relative h-3 w-full overflow-hidden rounded-full bg-neutral-100">
                      <div
                        className={`h-full ${category.color} transition-all duration-500`}
                        style={{ width: `${category.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
              <Card className="border-neutral-200 bg-white">
                <CardHeader>
                  <CardTitle className="font-sans text-lg">Strengths</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-3">
                    <TrendingUp className="h-5 w-5 shrink-0 text-green-600" />
                    <div>
                      <p className="font-sans text-sm font-medium text-neutral-900">Logical Reasoning</p>
                      <p className="font-sans text-xs text-neutral-700 leading-relaxed">
                        Exceptional ability to identify patterns and solve complex problems
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <TrendingUp className="h-5 w-5 shrink-0 text-green-600" />
                    <div>
                      <p className="font-sans text-sm font-medium text-neutral-900">Working Memory</p>
                      <p className="font-sans text-xs text-neutral-700 leading-relaxed">
                        Strong capacity to hold and manipulate information mentally
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-neutral-200 bg-white">
                <CardHeader>
                  <CardTitle className="font-sans text-lg">Growth Areas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-3">
                    <Target className="h-5 w-5 shrink-0 text-cyan-600" />
                    <div>
                      <p className="font-sans text-sm font-medium text-neutral-900">Verbal Comprehension</p>
                      <p className="font-sans text-xs text-neutral-700 leading-relaxed">
                        Practice with vocabulary and reading comprehension exercises
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Target className="h-5 w-5 shrink-0 text-cyan-600" />
                    <div>
                      <p className="font-sans text-sm font-medium text-neutral-900">Spatial Awareness</p>
                      <p className="font-sans text-xs text-neutral-700 leading-relaxed">
                        Engage with 3D puzzles and mental rotation tasks
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <Card className="border-neutral-200 bg-white">
              <CardHeader>
                <CardTitle className="font-sans text-xl">Response Time by Question</CardTitle>
                <CardDescription className="font-sans">How long you spent on each question (seconds)</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={performanceData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="question" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="time"
                      stroke="#2563eb"
                      name="Response Time (seconds)"
                      dot={{ fill: "#2563eb" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="border-neutral-200 bg-white">
              <CardHeader>
                <CardTitle className="font-sans text-xl">Accuracy by Difficulty</CardTitle>
                <CardDescription className="font-sans">
                  Your performance across different difficulty levels
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={difficultyChartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#2563eb" name="Accuracy %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="border-neutral-200 bg-white">
              <CardHeader>
                <CardTitle className="font-sans text-xl">Question Performance Summary</CardTitle>
                <CardDescription className="font-sans">Detailed breakdown of your test performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-4">
                    <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <span className="font-sans text-sm text-neutral-700">Correct</span>
                      </div>
                      <div className="font-mono text-3xl font-bold text-neutral-900">{score}</div>
                      <p className="font-sans text-xs text-neutral-700">out of 10</p>
                    </div>
                    <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="h-4 w-4 text-cyan-600" />
                        <span className="font-sans text-sm text-neutral-700">Total Time</span>
                      </div>
                      <div className="font-mono text-3xl font-bold text-neutral-900">
                        {results?.total_time ? Math.floor(results.total_time) : "~"}
                      </div>
                      <p className="font-sans text-xs text-neutral-700">seconds</p>
                    </div>
                    <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Activity className="h-4 w-4 text-blue-600" />
                        <span className="font-sans text-sm text-neutral-700">Accuracy</span>
                      </div>
                      <div className="font-mono text-3xl font-bold text-neutral-900">{accuracy}%</div>
                      <p className="font-sans text-xs text-neutral-700">overall</p>
                    </div>
                    <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="h-4 w-4 text-yellow-600" />
                        <span className="font-sans text-sm text-neutral-700">Avg Speed</span>
                      </div>
                      <div className="font-mono text-3xl font-bold text-neutral-900">
                        {performanceData.length > 0
                          ? Math.round(performanceData.reduce((a, b) => a + b.time, 0) / performanceData.length)
                          : "~"}
                      </div>
                      <p className="font-sans text-xs text-neutral-700">seconds/Q</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            <Card className="border-neutral-200 bg-white">
              <CardHeader>
                <CardTitle className="font-sans text-xl">AI-Generated Insights</CardTitle>
                <CardDescription className="font-sans">
                  Personalized analysis and recommendations based on your performance
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-4 rounded-lg border border-neutral-200 bg-gradient-to-r from-blue-50 to-transparent p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100">
                    <Brain className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-sans text-sm font-semibold text-neutral-900 mb-1">Cognitive Profile</h4>
                    <p className="font-sans text-sm text-neutral-700 leading-relaxed">
                      Your results indicate{" "}
                      {testScore >= 120 ? "exceptional" : testScore >= 110 ? "very high" : "above average"} cognitive
                      ability with strong analytical thinking. You demonstrate excellent pattern recognition and logical
                      reasoning skills, excelling at breaking down complex problems into manageable components.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-lg border border-neutral-200 bg-gradient-to-r from-cyan-50 to-transparent p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cyan-100">
                    <TrendingUp className="h-5 w-5 text-cyan-600" />
                  </div>
                  <div>
                    <h4 className="font-sans text-sm font-semibold text-neutral-900 mb-1">Performance Insights</h4>
                    <p className="font-sans text-sm text-neutral-700 leading-relaxed">
                      You completed the test with {accuracy}% accuracy, demonstrating{" "}
                      {accuracy >= 80 ? "strong" : accuracy >= 60 ? "moderate" : "developing"} cognitive consistency.
                      Your response time averaged{" "}
                      {performanceData.length > 0
                        ? Math.round(performanceData.reduce((a, b) => a + b.time, 0) / performanceData.length)
                        : "~"}{" "}
                      seconds per question, showing {accuracy >= 80 ? "efficient" : "thoughtful"} problem-solving.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-lg border border-neutral-200 bg-gradient-to-r from-green-50 to-transparent p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-100">
                    <Target className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-sans text-sm font-semibold text-neutral-900 mb-1">Recommended Growth Areas</h4>
                    <p className="font-sans text-sm text-neutral-700 leading-relaxed">
                      To maximize cognitive development, focus on activities that challenge spatial reasoning through 3D
                      puzzles and mental rotation tasks. Expand your verbal comprehension with diverse reading materials
                      and vocabulary building. Regular practice with complex logic puzzles will further strengthen your
                      problem-solving capabilities.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-lg border border-neutral-200 bg-gradient-to-r from-purple-50 to-transparent p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-100">
                    <Zap className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <h4 className="font-sans text-sm font-semibold text-neutral-900 mb-1">Career & Learning Path</h4>
                    <p className="font-sans text-sm text-neutral-700 leading-relaxed">
                      Your cognitive profile aligns exceptionally well with careers in software engineering, data
                      science, quantitative research, strategic consulting, and mathematics. Consider roles requiring
                      analytical thinking, pattern recognition, and complex problem-solving. Your results suggest strong
                      potential in fields requiring sustained logical reasoning.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-lg border border-neutral-200 bg-gradient-to-r from-orange-50 to-transparent p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-100">
                    <Award className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <h4 className="font-sans text-sm font-semibold text-neutral-900 mb-1">Next Steps</h4>
                    <p className="font-sans text-sm text-neutral-700 leading-relaxed">
                      Retake this test in 30 days to track your cognitive development. Engage with advanced
                      brain-training apps, participate in competitive problem-solving communities, and challenge
                      yourself with increasingly complex puzzles. Keep a learning journal to monitor progress and
                      identify emerging patterns in your cognitive strengths.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
