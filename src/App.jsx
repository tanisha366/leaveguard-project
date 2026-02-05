import { useState, useEffect } from 'react'
import { getLeaveRequests, createLeaveRequest, submitTestResult } from './api'

function App() {
  const [activeTab, setActiveTab] = useState('home')
  const [darkMode, setDarkMode] = useState(false)
  const [showLeaveModal, setShowLeaveModal] = useState(false)
  const [showTestModal, setShowTestModal] = useState(false)
  const [currentTest, setCurrentTest] = useState(null)
  const [testPhase, setTestPhase] = useState('mcq') // mcq, coding, result
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [codingAnswer, setCodingAnswer] = useState('')
  const [testScore, setTestScore] = useState(null)
  const [bubbles, setBubbles] = useState([])
  const [name, setName] = useState('')
  const [subjectInput, setSubjectInput] = useState('')
  const [reasonInput, setReasonInput] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [leaveRequests, setLeaveRequests] = useState([
    { id: 1, student: 'Aarav Sharma', subject: 'Medical Leave', status: 'pending', testScore: null },
    { id: 2, student: 'Priya Patel', subject: 'Family Emergency', status: 'testing', testScore: 85 },
    { id: 3, student: 'Rohan Kumar', subject: 'Personal Work', status: 'approved', testScore: 92 },
  ])

  const mcqQuestions = [
    {
      id: 1,
      question: 'What is the time complexity of binary search?',
      options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'],
      correct: 1
    },
    {
      id: 2,
      question: 'Which data structure uses LIFO principle?',
      options: ['Queue', 'Stack', 'Tree', 'Graph'],
      correct: 1
    },
    {
      id: 3,
      question: 'What does CSS stand for?',
      options: ['Computer Style Sheets', 'Cascading Style Sheets', 'Creative Style System', 'Code Style Sheets'],
      correct: 1
    }
  ]

  const codingQuestion = {
    title: 'Array Sum Problem',
    description: 'Write a function that takes an array of numbers and returns their sum.',
    template: 'function sumArray(arr) {\n  // Write your code here\n  \n}'
  }

  // Generate animated bubbles
  useEffect(() => {
    const newBubbles = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      left: (i * 12) + Math.random() * 8, // More evenly distributed
      top: Math.random() * 100,
      delay: Math.random() * 8,
      duration: 20 + Math.random() * 15,
      size: 40 + Math.random() * 60
    }))
    setBubbles(newBubbles)
  }, [])

  // Fetch leave requests from backend (if configured)
  useEffect(() => {
    let mounted = true
    getLeaveRequests().then(data => {
      if (mounted && Array.isArray(data)) setLeaveRequests(data)
    }).catch(() => {})
    return () => { mounted = false }
  }, [])

  const stats = [
    { label: 'Total Requests', value: '156', icon: '📋', color: 'from-blue-500 to-blue-600' },
    { label: 'Approved', value: '89', icon: '✓', color: 'from-green-500 to-green-600' },
    { label: 'In Testing', value: '42', icon: '📝', color: 'from-amber-500 to-amber-600' },
    { label: 'Avg Test Score', value: '87%', icon: '📊', color: 'from-purple-500 to-purple-600' },
  ]

  const features = [
    { title: 'Smart Testing', desc: 'Multi-round MCQ & coding assessments', icon: '🧠' },
    { title: 'Auto Evaluation', desc: 'Instant grading and feedback system', icon: '⚡' },
    { title: 'Anti-Cheating', desc: 'Advanced proctoring mechanisms', icon: '🔒' },
    { title: 'Dynamic Questions', desc: 'AI-generated contextual questions', icon: '🎯' },
  ]

  const handleRequestLeave = () => {
    setShowLeaveModal(true)
  }

  const handleStartTest = async () => {
    setIsSubmitting(true)
    try {
      // create leave request on backend and open test modal
      const payload = {
        student: name || 'Anonymous',
        subject: subjectInput || 'Leave Request',
        reason: reasonInput || '',
        status: 'testing',
        testScore: null,
      }
      const created = await createLeaveRequest(payload).catch(() => null)
      if (created && created.id) {
        setLeaveRequests(prev => [created, ...prev])
        setCurrentTest(created)
      }
      setShowLeaveModal(false)
      setShowTestModal(true)
      setTestPhase('mcq')
      setSelectedAnswers({})
      setCodingAnswer(codingQuestion.template)
      setTestScore(null)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleMCQSubmit = () => {
    const score = mcqQuestions.reduce((acc, q) => {
      return acc + (selectedAnswers[q.id] === q.correct ? 1 : 0)
    }, 0)
    setTestScore((score / mcqQuestions.length) * 50) // 50% weightage
    setTestPhase('coding')
  }

  const handleCodingSubmit = () => {
    // Simulate coding evaluation and submit result to backend
    const codingScore = 45 // Mock score
    const finalScore = (testScore || 0) + codingScore
    setTestScore(finalScore)
    setTestPhase('result')

    ;(async () => {
      try {
        if (currentTest && currentTest.id) {
          const status = finalScore >= 60 ? 'approved' : 'rejected'
          const updated = await submitTestResult(currentTest.id, { testScore: finalScore, status }).catch(() => null)
          if (updated && updated.id) {
            setLeaveRequests(prev => prev.map(r => r.id === updated.id ? updated : r))
            setCurrentTest(updated)
          }
        }
      } catch (e) {
        console.error(e)
      }
    })()
  }

  const handleViewRequest = (request) => {
    setCurrentTest(request)
    setShowTestModal(true)
    setTestPhase('result')
    setTestScore(request.testScore || 0)
  }

  return (
    <div className={`min-h-screen transition-all duration-500 relative overflow-hidden`}>
      {/* Animated Moving Gradient Background */}
      <div className={`fixed inset-0 transition-all duration-1000 ${
        darkMode 
          ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-gray-900' 
          : 'bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100'
      } animate-gradient-shift`} />
      
      {/* Animated Background Bubbles */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {bubbles.map(bubble => (
          <div
            key={bubble.id}
            className={`absolute rounded-full ${
              darkMode ? 'bg-gradient-to-br from-blue-500/10 to-cyan-500/10' : 'bg-gradient-to-br from-blue-400/15 to-indigo-400/15'
            } backdrop-blur-sm animate-float border ${
              darkMode ? 'border-blue-400/20' : 'border-blue-300/25'
            }`}
            style={{
              left: `${bubble.left}%`,
              top: `${bubble.top}%`,
              width: `${bubble.size}px`,
              height: `${bubble.size}px`,
              animation: `floatSmooth ${bubble.duration}s infinite ease-in-out`,
              animationDelay: `${bubble.delay}s`,
              boxShadow: darkMode 
                ? '0 0 30px rgba(59, 130, 246, 0.2), inset 0 0 15px rgba(59, 130, 246, 0.15)' 
                : '0 0 30px rgba(99, 102, 241, 0.2), inset 0 0 15px rgba(99, 102, 241, 0.15)'
            }}
          />
        ))}
      </div>

      {/* Navigation */}
      <nav className={`${
        darkMode ? 'bg-gray-800 shadow-purple-500/20' : 'bg-white'
      } shadow-lg sticky top-0 z-50 transition-all duration-500 backdrop-blur-sm bg-opacity-95`}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center transform hover:rotate-12 transition-transform">
                <span className="text-white text-xl font-bold">L</span>
              </div>
              <h1 className={`text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent ${
                darkMode ? 'opacity-90' : ''
              }`}>
                LeaveGuard
              </h1>
            </div>
            <div className="flex items-center gap-6">
              {['home', 'dashboard', 'tests', 'about'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all transform hover:scale-105 ${
                    activeTab === tab
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                      : darkMode 
                        ? 'text-gray-300 hover:text-white'
                        : 'text-gray-600 hover:text-indigo-600'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`p-2 rounded-lg transition-all transform hover:scale-110 ${
                  darkMode ? 'bg-gray-700 text-yellow-400' : 'bg-gray-100 text-gray-700'
                }`}
              >
                {darkMode ? '🌞' : '🌙'}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        {activeTab === 'home' && (
          <div className="space-y-16">
            {/* Hero Section */}
            <div className="text-center space-y-6 animate-fade-in">
              <h2 className={`text-5xl font-bold leading-tight transition-colors duration-500 ${
                darkMode ? 'text-white' : 'text-gray-900'
              }`}>
                Advanced Test-Based
                <span className="block bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent animate-gradient">
                  Leave Management System
                </span>
              </h2>
              <p className={`text-xl max-w-3xl mx-auto leading-relaxed transition-colors duration-500 ${
                darkMode ? 'text-gray-300' : 'text-gray-600'
              }`}>
                Revolutionizing student leave management by integrating academic evaluation 
                into the approval process, ensuring learning continuity and accountability.
              </p>
              <div className="flex gap-4 justify-center pt-4">
                <button 
                  onClick={handleRequestLeave}
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-2xl transform hover:-translate-y-1 hover:scale-105 transition-all duration-300"
                >
                  Request Leave
                </button>
                <button 
                  onClick={() => setActiveTab('dashboard')}
                  className={`px-8 py-3 rounded-lg font-semibold shadow-lg hover:shadow-2xl transform hover:-translate-y-1 hover:scale-105 transition-all duration-300 border-2 ${
                    darkMode 
                      ? 'bg-gray-800 text-blue-400 border-blue-500' 
                      : 'bg-white text-blue-600 border-blue-600'
                  }`}
                >
                  View Dashboard
                </button>
              </div>
            </div>

            {/* Features Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, idx) => (
                <div 
                  key={idx} 
                  className={`rounded-xl p-6 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 hover:rotate-1 cursor-pointer ${
                    darkMode ? 'bg-gray-800/90 backdrop-blur-lg border border-gray-700' : 'bg-white/90 backdrop-blur-lg'
                  }`}
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <div className="text-5xl mb-4 animate-bounce-slow">{feature.icon}</div>
                  <h3 className={`text-xl font-bold mb-2 ${
                    darkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    {feature.title}
                  </h3>
                  <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>{feature.desc}</p>
                </div>
              ))}
            </div>

            {/* Problem Statement */}
            <div className={`rounded-2xl p-8 shadow-xl transition-all duration-500 ${
              darkMode ? 'bg-gray-800/90 backdrop-blur-lg border border-gray-700' : 'bg-white/90 backdrop-blur-lg'
            }`}>
              <h3 className={`text-2xl font-bold mb-6 flex items-center gap-3 ${
                darkMode ? 'text-white' : 'text-gray-900'
              }`}>
                <span className="text-3xl">💡</span>
                The Challenge We Solve
              </h3>
              <div className={`space-y-4 leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                <p>
                  Traditional leave management systems create inefficiencies and disrupt learning continuity. 
                  Administrative approvals often lack academic context, leading to:
                </p>
                <ul className="grid md:grid-cols-2 gap-3 pl-6">
                  {['Biased leave approvals', 'Lack of accountability', 'Reduced academic performance', 'Inconsistent evaluation standards'].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-red-500 font-bold">✗</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className={`pt-4 font-semibold ${darkMode ? 'text-blue-400' : 'text-blue-700'}`}>
                  Our solution integrates structured testing—MCQs and coding assessments—ensuring students 
                  maintain learning continuity while requesting leave.
                </p>
              </div>
            </div>

            {/* How It Works Section */}
            <div className={`rounded-2xl p-8 shadow-xl transition-all duration-500 ${
              darkMode ? 'bg-gray-800/90 backdrop-blur-lg border border-gray-700' : 'bg-white/90 backdrop-blur-lg'
            }`}>
              <h3 className={`text-2xl font-bold mb-8 text-center ${
                darkMode ? 'text-white' : 'text-gray-900'
              }`}>
                <span className="text-3xl mr-2">⚙️</span>
                How It Works
              </h3>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { step: '01', icon: '📝', title: 'Submit Request', desc: 'Student fills out leave request form with reason and duration' },
                  { step: '02', icon: '✍️', title: 'Take Assessment', desc: 'Complete MCQ and coding tests covering missed coursework topics' },
                  { step: '03', icon: '✅', title: 'Get Approval', desc: 'System auto-approves if score ≥60%, ensuring learning continuity' }
                ].map((item, idx) => (
                  <div key={idx} className={`relative p-6 rounded-xl transition-all transform hover:scale-105 ${
                    darkMode ? 'bg-gray-700/50' : 'bg-gradient-to-br from-blue-50 to-indigo-50'
                  }`}>
                    <div className={`absolute -top-4 -left-4 w-12 h-12 rounded-full flex items-center justify-center font-bold text-white text-lg ${
                      darkMode ? 'bg-gradient-to-br from-blue-600 to-indigo-600' : 'bg-gradient-to-br from-blue-600 to-indigo-600'
                    }`}>
                      {item.step}
                    </div>
                    <div className="text-5xl mb-4 text-center">{item.icon}</div>
                    <h4 className={`text-xl font-bold mb-2 text-center ${
                      darkMode ? 'text-white' : 'text-gray-900'
                    }`}>{item.title}</h4>
                    <p className={`text-center ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats Showcase */}
            <div className={`rounded-2xl p-8 shadow-xl transition-all duration-500 ${
              darkMode ? 'bg-gradient-to-br from-blue-900/40 to-indigo-900/40 backdrop-blur-lg border border-blue-700/50' : 'bg-gradient-to-br from-blue-50 to-indigo-100 backdrop-blur-lg'
            }`}>
              <h3 className={`text-2xl font-bold mb-8 text-center ${
                darkMode ? 'text-white' : 'text-gray-900'
              }`}>
                <span className="text-3xl mr-2">📈</span>
                Platform Impact
              </h3>
              <div className="grid md:grid-cols-4 gap-6">
                {[
                  { value: '95%', label: 'Student Satisfaction', color: 'text-green-500' },
                  { value: '3x', label: 'Faster Approvals', color: 'text-blue-500' },
                  { value: '87%', label: 'Average Test Score', color: 'text-purple-500' },
                  { value: '2.5k+', label: 'Requests Processed', color: 'text-pink-500' }
                ].map((stat, idx) => (
                  <div key={idx} className="text-center transform hover:scale-110 transition-all">
                    <div className={`text-5xl font-bold mb-2 ${stat.color}`}>{stat.value}</div>
                    <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <h2 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              Dashboard Overview
            </h2>
            
            {/* Stats Grid */}
            <div className="grid md:grid-cols-4 gap-6">
              {stats.map((stat, idx) => (
                <div 
                  key={idx} 
                  className={`rounded-xl p-6 shadow-lg transform hover:scale-105 transition-all duration-300 cursor-pointer ${
                    darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'
                  }`}
                >
                  <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center text-2xl mb-4 animate-pulse-slow`}>
                    {stat.icon}
                  </div>
                  <div className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    {stat.value}
                  </div>
                  <div className={darkMode ? 'text-gray-400 mt-1' : 'text-gray-600 mt-1'}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Leave Requests Table */}
            <div className={`rounded-xl shadow-lg overflow-hidden ${
              darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'
            }`}>
              <div className="px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600">
                <h3 className="text-xl font-bold text-white">Recent Leave Requests</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className={darkMode ? 'bg-gray-900' : 'bg-gray-50'}>
                    <tr>
                      <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                        darkMode ? 'text-gray-400' : 'text-gray-500'
                      }`}>Student</th>
                      <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                        darkMode ? 'text-gray-400' : 'text-gray-500'
                      }`}>Subject</th>
                      <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                        darkMode ? 'text-gray-400' : 'text-gray-500'
                      }`}>Status</th>
                      <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                        darkMode ? 'text-gray-400' : 'text-gray-500'
                      }`}>Test Score</th>
                      <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${
                        darkMode ? 'text-gray-400' : 'text-gray-500'
                      }`}>Action</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${darkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
                    {leaveRequests.map(request => (
                      <tr 
                        key={request.id} 
                        className={`transition-all duration-200 ${
                          darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                        }`}
                      >
                        <td className={`px-6 py-4 whitespace-nowrap font-medium ${
                          darkMode ? 'text-white' : 'text-gray-900'
                        }`}>{request.student}</td>
                        <td className={`px-6 py-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                          {request.subject}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            request.status === 'approved' ? 'bg-green-100 text-green-700' :
                            request.status === 'testing' ? 'bg-amber-100 text-amber-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {request.status}
                          </span>
                        </td>
                        <td className={`px-6 py-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                          {request.testScore ? `${request.testScore}%` : '-'}
                        </td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => handleViewRequest(request)}
                            className="text-indigo-600 hover:text-indigo-800 dark:text-purple-400 dark:hover:text-purple-300 font-medium transform hover:scale-110 transition-all"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tests' && (
          <div className="space-y-8">
            <h2 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              Assessment Center
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className={`rounded-xl p-8 shadow-xl transform hover:scale-105 transition-all duration-300 cursor-pointer ${
                darkMode ? 'bg-gradient-to-br from-indigo-900 to-purple-900 border border-indigo-700' : 'bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200'
              }`}>
                <div className="text-5xl mb-4">📝</div>
                <h3 className={`text-2xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  MCQ Assessment
                </h3>
                <p className={`mb-6 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  Multiple choice questions to test your understanding of course concepts. 3 questions, 50% weightage.
                </p>
                <button 
                  onClick={() => {
                    setShowTestModal(true)
                    setTestPhase('mcq')
                    setSelectedAnswers({})
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
                >
                  Start MCQ Test
                </button>
              </div>

              <div className={`rounded-xl p-8 shadow-xl transform hover:scale-105 transition-all duration-300 cursor-pointer ${
                darkMode ? 'bg-gradient-to-br from-purple-900 to-pink-900 border border-purple-700' : 'bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200'
              }`}>
                <div className="text-5xl mb-4">💻</div>
                <h3 className={`text-2xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  Coding Challenge
                </h3>
                <p className={`mb-6 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  Practical coding problems to evaluate your programming skills. 1 problem, 50% weightage.
                </p>
                <button 
                  onClick={() => {
                    setShowTestModal(true)
                    setTestPhase('coding')
                    setCodingAnswer(codingQuestion.template)
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
                >
                  Start Coding Test
                </button>
              </div>
            </div>

            <div className={`rounded-xl p-8 shadow-xl ${
              darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'
            }`}>
              <h3 className={`text-2xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                📊 Assessment Guidelines
              </h3>
              <ul className={`space-y-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                <li className="flex items-start gap-3">
                  <span className="text-green-500">✓</span>
                  <span>Complete both MCQ and Coding rounds to submit leave request</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green-500">✓</span>
                  <span>Minimum 60% score required for leave approval</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green-500">✓</span>
                  <span>Tests are auto-graded with instant results</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green-500">✓</span>
                  <span>Anti-cheating mechanisms active during assessment</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="space-y-8">
            <div className={`rounded-2xl p-8 shadow-xl transition-all duration-500 ${
              darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'
            }`}>
              <h2 className={`text-3xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                About LeaveGuard
              </h2>
              <div className={`space-y-6 leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                <p className="text-lg">
                  LeaveGuard is an innovative educational technology solution designed to transform 
                  how institutions manage student leave requests.
                </p>
                <div className="grid md:grid-cols-2 gap-6 pt-4">
                  <div className="space-y-4">
                    <h3 className={`text-xl font-bold ${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>
                      Key Features
                    </h3>
                    <ul className="space-y-2">
                      {['Multi-round testing process', 'Automated evaluation system', 'Dynamic question generation', 'Comprehensive analytics', 'Anti-cheating mechanisms'].map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 transform hover:translate-x-2 transition-transform">
                          <span className="text-green-500 font-bold mt-1">✓</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-4">
                    <h3 className={`text-xl font-bold ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>
                      Benefits
                    </h3>
                    <ul className="space-y-2">
                      {['Ensures learning continuity', 'Reduces bias in approvals', 'Increases accountability', 'Improves academic outcomes', 'Data-driven decisions'].map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 transform hover:translate-x-2 transition-transform">
                          <span className="text-green-500 font-bold mt-1">✓</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Leave Request Modal */}
      {showLeaveModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className={`rounded-2xl p-8 max-w-md w-full shadow-2xl transform transition-all ${
            darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'
          }`}>
            <h3 className={`text-2xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              Request Leave
            </h3>
            <div className="space-y-4 mb-6">
              <input 
                type="text" 
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full px-4 py-3 rounded-lg border-2 focus:outline-none focus:border-indigo-500 transition-all ${
                  darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'
                }`}
              />
              <input 
                type="text" 
                placeholder="Leave Subject"
                value={subjectInput}
                onChange={(e) => setSubjectInput(e.target.value)}
                className={`w-full px-4 py-3 rounded-lg border-2 focus:outline-none focus:border-indigo-500 transition-all ${
                  darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'
                }`}
              />
              <textarea 
                placeholder="Reason for leave"
                rows="4"
                value={reasonInput}
                onChange={(e) => setReasonInput(e.target.value)}
                className={`w-full px-4 py-3 rounded-lg border-2 focus:outline-none focus:border-indigo-500 transition-all ${
                  darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'
                }`}
              />
            </div>
            <div className="flex gap-3">
              <button 
                onClick={handleStartTest}
                disabled={isSubmitting}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Submitting...' : 'Proceed to Test'}
              </button>
              <button 
                onClick={() => setShowLeaveModal(false)}
                className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                  darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Test Modal */}
      {showTestModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in overflow-y-auto">
          <div className={`rounded-2xl p-8 max-w-3xl w-full shadow-2xl my-8 ${
            darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'
          }`}>
            {testPhase === 'mcq' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    MCQ Assessment
                  </h3>
                  <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                    darkMode ? 'bg-indigo-900 text-indigo-300' : 'bg-indigo-100 text-indigo-700'
                  }`}>
                    Round 1/2
                  </span>
                </div>
                
                {mcqQuestions.map((q, idx) => (
                  <div key={q.id} className={`p-6 rounded-xl ${
                    darkMode ? 'bg-gray-700' : 'bg-gray-50'
                  }`}>
                    <p className={`font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                      {idx + 1}. {q.question}
                    </p>
                    <div className="space-y-2">
                      {q.options.map((option, optIdx) => (
                        <label 
                          key={optIdx}
                          className={`flex items-center p-3 rounded-lg cursor-pointer transition-all ${
                            selectedAnswers[q.id] === optIdx
                              ? 'bg-indigo-600 text-white'
                              : darkMode 
                                ? 'bg-gray-800 text-gray-300 hover:bg-gray-600' 
                                : 'bg-white hover:bg-gray-100'
                          }`}
                        >
                          <input 
                            type="radio"
                            name={`q${q.id}`}
                            checked={selectedAnswers[q.id] === optIdx}
                            onChange={() => setSelectedAnswers({...selectedAnswers, [q.id]: optIdx})}
                            className="mr-3"
                          />
                          {option}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={handleMCQSubmit}
                    disabled={Object.keys(selectedAnswers).length < mcqQuestions.length}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Submit & Continue
                  </button>
                  <button 
                    onClick={() => setShowTestModal(false)}
                    className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                      darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {testPhase === 'coding' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    Coding Challenge
                  </h3>
                  <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                    darkMode ? 'bg-purple-900 text-purple-300' : 'bg-purple-100 text-purple-700'
                  }`}>
                    Round 2/2
                  </span>
                </div>

                <div className={`p-6 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <h4 className={`text-xl font-bold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    {codingQuestion.title}
                  </h4>
                  <p className={`mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    {codingQuestion.description}
                  </p>
                  <textarea 
                    value={codingAnswer}
                    onChange={(e) => setCodingAnswer(e.target.value)}
                    rows="12"
                    className={`w-full px-4 py-3 rounded-lg border-2 focus:outline-none focus:border-purple-500 transition-all font-mono text-sm ${
                      darkMode ? 'bg-gray-900 border-gray-600 text-green-400' : 'border-gray-300 bg-gray-800 text-green-300'
                    }`}
                  />
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={handleCodingSubmit}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
                  >
                    Submit Test
                  </button>
                  <button 
                    onClick={() => setShowTestModal(false)}
                    className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                      darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {testPhase === 'result' && (
              <div className="space-y-6 text-center">
                <div className="text-6xl mb-4 animate-bounce">
                  {testScore >= 60 ? '🎉' : '📚'}
                </div>
                <h3 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  Test Completed!
                </h3>
                <div className={`text-6xl font-bold ${
                  testScore >= 60 ? 'text-green-500' : 'text-amber-500'
                }`}>
                  {testScore}%
                </div>
                <p className={`text-xl ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  {testScore >= 60 
                    ? '✓ Great job! Your leave request has been approved.' 
                    : 'You need at least 60% to get approval. Keep learning!'}
                </p>
                <div className={`p-6 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <div className="grid grid-cols-2 gap-4 text-left">
                    <div>
                      <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>MCQ Score</p>
                      <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        {testScore ? Math.round(testScore * 0.5) : 0}%
                      </p>
                    </div>
                    <div>
                      <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Coding Score</p>
                      <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        {testScore ? Math.round(testScore * 0.5) : 0}%
                      </p>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setShowTestModal(false)
                    setActiveTab('dashboard')
                  }}
                  className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
                >
                  View Dashboard
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className={`mt-20 transition-all duration-500 ${
        darkMode ? 'bg-gray-900 border-t border-gray-800' : 'bg-gray-900'
      }`}>
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center">
            <p className="text-gray-400">© 2026 LeaveGuard. Transforming Education Management.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
