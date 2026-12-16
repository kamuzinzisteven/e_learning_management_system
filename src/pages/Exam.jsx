import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationsContext'
import useApiData from '../hooks/useApiData'
import { apiRequest } from '../api'
import styles from '../styles/Exam.module.scss'
import Alert from '@mui/material/Alert'

const LETTERS = ['A', 'B', 'C', 'D']
const ITEMS_PER_PAGE = 2
function formatTime(secs) {
  const m = Math.floor(secs / 60).toString().padStart(2, '0')
  const s = (secs % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

function minsToSecs(mins) {
  return Number(mins) * 60
}

function secsToMins(secs) {
  return Math.round(secs / 60)
}

function createAttemptExam(exam, attemptNumber) {
  const baseQuestions = exam.questions.map(question => ({
    ...question,
    options: [...question.options],
  }))

  return {
    ...exam,
    attemptNumber,
    questions: baseQuestions,
  }
}

function ExamManager({ exams, onUpdate, onAddQuestion, darkMode }) {
  const [selectedExamId, setSelectedExamId] = useState(exams[0]?.id || 1)
  const [expandedQ, setExpandedQ] = useState(null)
  const [timeMins, setTimeMins] = useState(secsToMins(exams[0]?.timeLimit || 1200))
  const [savedFlash, setSavedFlash] = useState({})
  const [timeSaved, setTimeSaved] = useState(false)

  useEffect(() => {
    if (exams.length && !exams.some(exam => exam.id === selectedExamId)) {
      setSelectedExamId(exams[0].id)
      setTimeMins(secsToMins(exams[0].timeLimit))
    }
  }, [exams, selectedExamId])

  const selectedExam = exams.find(exam => exam.id === selectedExamId)

  function handleExamChange(id) {
    const exam = exams.find(item => item.id === Number(id))
    setSelectedExamId(Number(id))
    setTimeMins(secsToMins(exam?.timeLimit || 1200))
    setExpandedQ(null)
    setSavedFlash({})
    setTimeSaved(false)
  }

  async function handleSaveTime() {
    const mins = Number(timeMins)
    if (isNaN(mins) || mins < 1 || mins > 120) {
      alert('Please enter a time between 1 and 120 minutes')
      return
    }

    try {
      const saved = await onUpdate(selectedExamId, exam => ({
        ...exam,
        timeLimit: minsToSecs(mins),
      }))
      if (!saved) return
      setTimeSaved(true)
      setTimeout(() => setTimeSaved(false), 2000)
    } catch (error) {
      alert(error.message)
    }
  }

  async function handleSaveQuestion(updatedQuestion) {
    try {
      const saved = await onUpdate(selectedExamId, exam => ({
        ...exam,
        totalMarks: exam.questions.length * 2,
        questions: exam.questions.map(question =>
          question.id === updatedQuestion.id ? updatedQuestion : question
        ),
      }))
      if (!saved) return

      setSavedFlash(prev => ({ ...prev, [updatedQuestion.id]: true }))
      setTimeout(() => {
        setSavedFlash(prev => ({ ...prev, [updatedQuestion.id]: false }))
      }, 2000)
    } catch (error) {
      alert(error.message)
    }
  }

  if (!selectedExam) return null

  return (
    <div>
      <label>
        <span className={styles.editLabel}>Select Exam to Edit:</span>
        <select
          className={styles.manageExamSelect}
          value={selectedExamId}
          onChange={e => handleExamChange(e.target.value)}
        >
          {exams.map(exam => (
            <option key={exam.id} value={exam.id}>
              {exam.courseName}
            </option>
          ))}
        </select>
      </label>

      <div className={[styles.manageCard, darkMode ? styles.dark : ''].join(' ')}>
        <div className={styles.manageCardHeader}>
          <div className={styles.manageCardTitle}>{selectedExam.courseName}</div>
          <div style={{ fontSize: '0.85rem', opacity: 0.85 }}>
            {selectedExam.questions.length} questions · {secsToMins(selectedExam.timeLimit)} min
          </div>
        </div>

        <div className={styles.timeLimitRow}>
          <span className={styles.timeLimitLabel}>Time Limit:</span>
          <input
            className={styles.timeLimitInput}
            type="number"
            min={1}
            max={120}
            value={timeMins}
            onChange={e => {
              setTimeMins(e.target.value)
              setTimeSaved(false)
            }}
          />
          <span className={styles.timeLimitNote}>minutes (1-120)</span>
          <button className={styles.saveTimeBtn} onClick={handleSaveTime} type="button">
            Save Time
          </button>
          {timeSaved && <span className={styles.savedFlash}>Saved</span>}
        </div>

        <div className={styles.questionsList}>
          <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: 12, paddingLeft: 4 }}>
            Click a question to expand and edit it.
          </div>

          <button className={styles.saveQuestionBtn} onClick={() => onAddQuestion(selectedExamId)} type="button">
            Add Question
          </button>

          {selectedExam.questions.map((question, index) => (
            <QuestionEditor
              key={question.id}
              question={question}
              index={index}
              isExpanded={expandedQ === question.id}
              onToggle={() => setExpandedQ(expandedQ === question.id ? null : question.id)}
              onSave={handleSaveQuestion}
              savedFlash={!!savedFlash[question.id]}
              darkMode={darkMode}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function AddExamForm({ onAdd, courses, darkMode }) {
  const [title, setTitle] = useState('')
  const [courseId, setCourseId] = useState('')
  const [timeMins, setTimeMins] = useState(20)

  async function handleSubmit() {
    const cleanTitle = title.trim()
    const cleanTime = Number(timeMins)

    if (!cleanTitle || !courseId) {
      alert('Please enter an exam name')
      return
    }

    if (isNaN(cleanTime) || cleanTime < 1 || cleanTime > 120) {
      alert('Please enter a time between 1 and 120 minutes')
      return
    }

    const created = await onAdd({ title: cleanTitle, courseId: Number(courseId), timeLimit: minsToSecs(cleanTime) })
    if (!created) return

    setTitle('')
    setCourseId('')
    setTimeMins(20)
  }

  return (
    <div className={[styles.manageCard, darkMode ? styles.dark : ''].join(' ')}>
      <div className={styles.manageCardHeader}>
        <div className={styles.manageCardTitle}>Add New Exam</div>
        <div style={{ fontSize: '0.85rem', opacity: 0.85 }}>
          Students will see a notification when you publish it.
        </div>
      </div>

      <div className={styles.addExamGrid}>
        <div>
          <label className={styles.editLabel}>Exam Title</label>
          <input
            className={styles.timeLimitInput}
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Enter exam title"
          />
        </div>
        <div>
          <label className={styles.editLabel}>Course</label>
          <select className={styles.timeLimitInput} value={courseId}
            onChange={e => setCourseId(e.target.value)}>
            <option value="">Select a course</option>
            {courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
          </select>
        </div>
        <div>
          <label className={styles.editLabel}>Time Limit (minutes)</label>
          <input
            className={styles.timeLimitInput}
            type="number"
            min={1}
            max={120}
            value={timeMins}
            onChange={e => setTimeMins(e.target.value)}
          />
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <button className={styles.saveQuestionBtn} onClick={handleSubmit} type="button">
          Create Exam
        </button>
      </div>
    </div>
  )
}

function QuestionEditor({ question, index, isExpanded, onToggle, onSave, savedFlash, darkMode }) {
  const [qText, setQText] = useState(question.question)
  const [options, setOptions] = useState([...question.options])
  const [correct, setCorrect] = useState(question.correct)
  const [explanation, setExplanation] = useState(question.explanation)

  useEffect(() => {
    setQText(question.question)
    setOptions([...question.options])
    setCorrect(question.correct)
    setExplanation(question.explanation)
  }, [question])

  function handleOptionChange(indexToUpdate, value) {
    setOptions(prev => prev.map((option, indexValue) => (indexValue === indexToUpdate ? value : option)))
  }

  function handleSave() {
    if (!qText.trim()) {
      alert('Question text cannot be empty')
      return
    }

    for (let i = 0; i < options.length; i += 1) {
      if (!options[i].trim()) {
        alert(`Option ${LETTERS[i]} cannot be empty`)
        return
      }
    }

    onSave({
      ...question,
      question: qText.trim(),
      options: options.map(option => option.trim()),
      correct,
      explanation: explanation.trim(),
    })
  }

  return (
    <div className={styles.questionManageItem}>
      <div className={styles.questionManageHeader} onClick={onToggle}>
        <div className={styles.questionNum}>{index + 1}</div>
        <div className={styles.questionPreview}>{question.question}</div>
        <div className={styles.editChevron}>{isExpanded ? 'Close' : 'Edit'}</div>
      </div>

      {isExpanded && (
        <div className={styles.questionEditForm}>
          <div>
            <label className={styles.editLabel}>Question Text</label>
            <textarea
              className={styles.editInput}
              rows={3}
              value={qText}
              onChange={e => setQText(e.target.value)}
              placeholder="Enter the question..."
            />
          </div>

          <div>
            <label className={styles.editLabel}>Answer Options</label>
            <div className={styles.optionsEditGrid}>
              {options.map((option, optionIndex) => (
                <div key={optionIndex} className={styles.optionEditRow}>
                  <div
                    className={[
                      styles.optionEditLetter,
                      correct === optionIndex ? styles.isCorrect : '',
                    ].join(' ')}
                  >
                    {LETTERS[optionIndex]}
                  </div>
                  <input
                    className={[
                      styles.optionEditInput,
                      correct === optionIndex ? styles.isCorrect : '',
                    ].join(' ')}
                    type="text"
                    value={option}
                    onChange={e => handleOptionChange(optionIndex, e.target.value)}
                    placeholder={`Option ${LETTERS[optionIndex]}`}
                  />
                  <button
                    className={[
                      styles.setCorrectBtn,
                      correct === optionIndex ? styles.active : '',
                    ].join(' ')}
                    onClick={() => setCorrect(optionIndex)}
                    type="button"
                  >
                    {correct === optionIndex ? 'Correct' : 'Set Correct'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className={styles.editLabel}>Explanation</label>
            <textarea
              className={styles.explanationInput}
              value={explanation}
              onChange={e => setExplanation(e.target.value)}
              placeholder="Explain why the correct answer is right..."
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className={styles.saveQuestionBtn} onClick={handleSave} type="button">
              Save Question
            </button>
            {savedFlash && <span className={styles.savedFlash}>Question saved</span>}
          </div>
        </div>
      )}
    </div>
  )
}

function ExamList({ exams, onStart, results, activeAttempts, darkMode }) {
  const icons = { 1: '💻', 2: '🎨', 3: '🔬', 4: '📣', 5: '🔒', 6: '📊' }

  return (
    <div className={styles.examGrid}>
      {exams.map(exam => {
        const result = results[exam.id] || exam.lastAttempt

        return (
          <div key={exam.id} className={[styles.examCard, darkMode ? styles.dark : ''].join(' ')}>
            <div className={styles.examCardIcon}>{icons[exam.courseId] || '📝'}</div>

            {result && (
              <div className={`${styles.scoreBadge} ${result.passed ? styles.pass : styles.fail}`}>
                Last score: {result.score}/{result.totalMarks}
              </div>
            )}

            <div className={styles.examCardTitle}>{exam.courseName}</div>
            <div className={styles.examCardMeta}>
              {secsToMins(exam.timeLimit)} minutes · {exam.questions.length} questions
              <br />
              Total marks: {exam.totalMarks} · Pass mark: {exam.totalMarks / 2}/{exam.totalMarks}
            </div>

            <button className={styles.startBtn} onClick={() => onStart(exam, activeAttempts[exam.id])} type="button">
              {activeAttempts[exam.id] ? 'Continue Exam' : result ? 'Retake Exam' : 'Start Exam'}
            </button>
          </div>
        )
      })}
    </div>
  )
}

function ExamScreen({ exam, attempt, onFinish, onSave, onLeave, darkMode }) {
  const [currentQ, setCurrentQ] = useState(attempt.currentQuestion || 0)
  const [answers, setAnswers] = useState(attempt.answers || {})
  const [timeLeft, setTimeLeft] = useState(attempt.timeLeft ?? exam.timeLimit)
  const [showWarning, setShowWarning] = useState(false)
  const submittedRef = useRef(false)
  const timerStartedAt = useRef(Date.now())
  const initialTimeLeft = useRef(attempt.timeLeft ?? exam.timeLimit)

  useEffect(() => {
    if (timeLeft <= 0) {
      submitExam(answers)
      return undefined
    }

    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - timerStartedAt.current) / 1000)
      setTimeLeft(Math.max(0, initialTimeLeft.current - elapsed))
    }, 250)
    return () => clearInterval(timer)
  }, [answers, timeLeft])

  useEffect(() => {
    onSave(attempt.id, answers, currentQ).catch(() => {})
  }, [answers, currentQ])

  function selectAnswer(optionIndex) {
    const questionId = exam.questions[currentQ].id
    setAnswers(prev => ({ ...prev, [questionId]: optionIndex }))
    setShowWarning(false)
  }

  function goNext() {
    const questionId = exam.questions[currentQ].id
    if (answers[questionId] === undefined) {
      setShowWarning(true)
      return
    }

    setShowWarning(false)
    if (currentQ < exam.questions.length - 1) {
      setCurrentQ(prev => prev + 1)
    }
  }

  function goPrev() {
    setShowWarning(false)
    if (currentQ > 0) {
      setCurrentQ(prev => prev - 1)
    }
  }

  function jumpTo(index) {
    setShowWarning(false)
    setCurrentQ(index)
  }

  async function submitExam(finalAnswers) {
    if (submittedRef.current) return
    submittedRef.current = true
    try {
      await onSave(attempt.id, finalAnswers, currentQ)
      const saved = await onFinish({
        exam,
        answers: finalAnswers,
        timeTaken: exam.timeLimit - timeLeft,
      })
      if (!saved) submittedRef.current = false
    } catch {
      submittedRef.current = false
    }
  }

  function handleSubmit() {
    const unanswered = exam.questions.filter(question => answers[question.id] === undefined).length
    if (unanswered > 0 && !window.confirm(`${unanswered} question(s) unanswered. Submit anyway?`)) {
      return
    }
    submitExam(answers)
  }

  const question = exam.questions[currentQ]
  const selectedAnswer = answers[question.id]
  const progress = ((currentQ + 1) / exam.questions.length) * 100
  const isWarning = timeLeft <= 120

  return (
    <div className={[styles.examScreen, darkMode ? styles.dark : ''].join(' ')}>
      <div className={styles.examHeader}>
        <div className={styles.examTitle}>
          {exam.courseName} {exam.attemptNumber > 1 ? `(Attempt ${exam.attemptNumber})` : ''}
        </div>
        <div className={[styles.timer, isWarning ? styles.warning : ''].join(' ')}>
          {formatTime(timeLeft)}
        </div>
      </div>

      <button className={styles.btnPrev} onClick={() => onLeave(attempt.id, answers, currentQ)} type="button">Pause / Leave Exam</button>

      <div className={styles.progressStrip}>
        <div className={styles.progressStripFill} style={{ width: `${progress}%` }} />
      </div>

      <div className={styles.questionCounter}>
        Question {currentQ + 1} of {exam.questions.length}
      </div>

      <div className={styles.questionBody}>
        <div className={styles.questionText}>{question.question}</div>

        {showWarning && (
          <div className={styles.warningBox}>
            Please select an answer before moving to the next question.
          </div>
        )}

        <div className={styles.optionsList}>
          {question.options.map((option, index) => (
            <div
              key={index}
              className={[
                styles.option,
                selectedAnswer === index ? styles.selected : '',
                darkMode ? styles.dark : '',
              ].join(' ')}
              onClick={() => selectAnswer(index)}
            >
              <div className={styles.optionLetter}>{LETTERS[index]}</div>
              <div className={styles.optionText}>{option}</div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.examFooter}>
        <button className={styles.btnPrev} onClick={goPrev} disabled={currentQ === 0} type="button">
          Previous
        </button>

        <div className={styles.dotNav}>
          {exam.questions.map((item, index) => (
            <div
              key={item.id}
              className={[
                styles.dot,
                index === currentQ ? styles.current : '',
                answers[item.id] !== undefined ? styles.answered : '',
              ].join(' ')}
              onClick={() => jumpTo(index)}
              title={`Question ${index + 1}`}
            >
              {index + 1}
            </div>
          ))}
        </div>

        {currentQ < exam.questions.length - 1 ? (
          <button className={styles.btnNext} onClick={goNext} type="button">
            Next
          </button>
        ) : (
          <button className={styles.btnSubmit} onClick={handleSubmit} type="button">
            Submit
          </button>
        )}
      </div>
    </div>
  )
}

function ResultsScreen({ result, onRetake, onBack, darkMode }) {
  const { exam, answers, score, correct, wrong, totalMarks, passed, timeTaken, attemptNumber } = result
  const [expanded, setExpanded] = useState({})
  const percent = Math.round((score / totalMarks) * 100)

  return (
    <div className={[styles.resultsScreen, darkMode ? styles.dark : ''].join(' ')}>
      <div className={styles.resultsHeader}>
        <div className={styles.resultsTrophy}>{passed ? '🏆' : '📋'}</div>
        <div className={`${styles.resultsTitle} ${passed ? styles.pass : styles.fail}`}>
          {passed ? 'Congratulations! You Passed!' : 'Keep Practicing'}
        </div>
        <div className={styles.resultsSubtitle}>
          {exam.courseName} · Attempt {attemptNumber}
        </div>

        <div className={`${styles.scoreCircle} ${passed ? styles.pass : styles.fail}`}>
          <div className={`${styles.scoreNum} ${passed ? styles.pass : styles.fail}`}>
            {score}/{totalMarks}
          </div>
          <div className={styles.scoreLabel}>{percent}%</div>
        </div>
      </div>

      <div className={styles.statsRow}>
        <div className={styles.statItem}>
          <div className={styles.statNum} style={{ color: '#10b981' }}>
            {correct}
          </div>
          <div className={styles.statLabel}>Correct</div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statNum} style={{ color: '#ef4444' }}>
            {wrong}
          </div>
          <div className={styles.statLabel}>Wrong</div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statNum}>{exam.questions.length - correct - wrong}</div>
          <div className={styles.statLabel}>Skipped</div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statNum}>{formatTime(timeTaken)}</div>
          <div className={styles.statLabel}>Time Taken</div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statNum}>{totalMarks / 2}</div>
          <div className={styles.statLabel}>Pass Mark</div>
        </div>
      </div>

      <div className={styles.reviewSection}>
        <div className={styles.reviewTitle}>Answer Review</div>
        <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: 16 }}>
          Click any question to see the explanation.
        </p>

        {exam.questions.map((question, index) => {
          const studentAnswer = answers[question.id]
          const isCorrect = studentAnswer === question.correct
          const isSkipped = studentAnswer === undefined
          const isOpen = expanded[question.id]

          return (
            <div key={question.id} className={styles.reviewItem}>
              <div
                className={styles.reviewItemHeader}
                onClick={() => setExpanded(prev => ({ ...prev, [question.id]: !prev[question.id] }))}
              >
                <div
                  className={`${styles.reviewItemNum} ${
                    isCorrect ? styles.correct : styles.wrong
                  }`}
                >
                  {index + 1}
                </div>
                <div className={styles.reviewItemQuestion}>{question.question}</div>
                <div
                  className={`${styles.reviewItemStatus} ${
                    isCorrect ? styles.correct : styles.wrong
                  }`}
                >
                  {isSkipped ? 'Skipped' : isCorrect ? 'Correct' : 'Wrong'} {isOpen ? '▲' : '▼'}
                </div>
              </div>

              {isOpen && (
                <div className={styles.reviewItemBody}>
                  {!isSkipped && (
                    <div className={styles.reviewAnswerRow}>
                      <span className={`${styles.reviewAnswerLabel} ${styles.your}`}>
                        Your answer:
                      </span>
                      <span className={styles.reviewAnswerText}>
                        {LETTERS[studentAnswer]}. {question.options[studentAnswer]}
                      </span>
                    </div>
                  )}
                  {!isCorrect && (
                    <div className={styles.reviewAnswerRow}>
                      <span className={`${styles.reviewAnswerLabel} ${styles.correct}`}>
                        Correct answer:
                      </span>
                      <span className={styles.reviewAnswerText}>
                        {LETTERS[question.correct]}. {question.options[question.correct]}
                      </span>
                    </div>
                  )}
                  <div className={styles.explanationBox}>{question.explanation}</div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className={styles.resultsActions}>
        <button className={styles.btnBack} onClick={onBack} type="button">
          Back to Exams
        </button>
        <button className={styles.btnRetake} onClick={onRetake} type="button">
          Retake Exam
        </button>
      </div>
    </div>
  )
}

export default function ExamPage() {
  const navigate = useNavigate()
  const { darkMode } = useTheme()
  const { currentUser } = useAuth()
  const canManageExams = ['Admin', 'Teacher'].includes(currentUser?.role)
  const { addNotification } = useNotifications()

  const { data: exams, loading, error, reload: reloadExams } = useApiData('/exams', [])
  const { data: courses, error: coursesError } = useApiData('/courses', [])
  const [activeTab, setActiveTab] = useState(canManageExams ? 'manage' : 'take')
  const [screen, setScreen] = useState('list')
  const [activeExam, setActiveExam] = useState(null)
  const [results, setResults] = useState({})
  const [currentResult, setCurrentResult] = useState(null)
  const [serverError, setServerError] = useState('')
  const [activeAttempts, setActiveAttempts] = useState({})
  const progressSaveQueues = useRef({})
  const approvedUnload = useRef(false)

  async function refreshActiveAttempts() {
    if (currentUser?.role !== 'Student') return {}
    const response = await apiRequest('/attempts/active')
    const byExam = Object.fromEntries(response.data.map(attempt => [attempt.examId, attempt]))
    setActiveAttempts(byExam)
    return byExam
  }

  useEffect(() => {
    refreshActiveAttempts().catch(() => {})
  }, [currentUser?.id])

  useEffect(() => {
    if (screen !== 'exam') return undefined
    const confirmNavigation = event => {
      const link = event.target.closest?.('a[href]')
      if (!link) return
      const destination = new URL(link.href, window.location.href)
      if (destination.origin === window.location.origin && destination.pathname === window.location.pathname) return
      event.preventDefault()
      event.stopImmediatePropagation()
      if (!window.confirm('Leave this exam? Your answers will be saved, but the timer will keep running.')) return
      const attemptId = activeExam && activeAttempts[activeExam.id]?.id
      const pendingSave = attemptId ? progressSaveQueues.current[attemptId] : null
      Promise.resolve(pendingSave).then(() => {
        if (destination.origin !== window.location.origin) {
          approvedUnload.current = true
          window.location.assign(destination.href)
        } else {
          navigate(`${destination.pathname}${destination.search}${destination.hash}`)
        }
      }).catch(requestError => setServerError(requestError.message))
    }
    const confirmUnload = event => {
      if (approvedUnload.current) return
      event.preventDefault()
      event.returnValue = ''
    }
    document.addEventListener('click', confirmNavigation, true)
    window.addEventListener('beforeunload', confirmUnload)
    return () => {
      document.removeEventListener('click', confirmNavigation, true)
      window.removeEventListener('beforeunload', confirmUnload)
    }
  }, [screen, activeExam, activeAttempts, navigate])

  async function handleExamUpdate(examId, updaterFn) {
    const exam = exams.find(item => item.id === examId)
    if (!exam) return false
    const updatedExam = updaterFn(exam)
    try {
      setServerError('')
      if (updatedExam.timeLimit !== exam.timeLimit) {
        await apiRequest(`/exams/${examId}`, {
          method: 'PUT',
          body: JSON.stringify({ duration_minutes: secsToMins(updatedExam.timeLimit) }),
        })
      }
      const updatedQuestion = updatedExam.questions.find((question, index) =>
        JSON.stringify(question) !== JSON.stringify(exam.questions[index])
      )
      if (updatedQuestion) {
        await apiRequest(`/exam-questions/${updatedQuestion.id}`, {
          method: 'PUT',
          body: JSON.stringify(updatedQuestion),
        })
      }
      await reloadExams()
      return true
    } catch (requestError) {
      setServerError(requestError.message)
      return false
    }
  }

  async function handleAddQuestion(examId) {
    try {
      setServerError('')
      await apiRequest('/exam-questions', {
        method: 'POST',
        body: JSON.stringify({
          exam_id: examId,
          question: 'New question',
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correct: 0,
          explanation: '',
        }),
      })
      await reloadExams()
    } catch (requestError) {
      setServerError(requestError.message)
    }
  }

  async function handleAddExam({ title, courseId, timeLimit }) {
    try {
      setServerError('')
      const courseName = courses.find(course => Number(course.id) === Number(courseId))?.title || title
      await apiRequest('/exams', {
        method: 'POST',
        body: JSON.stringify({
          title,
          course_id: courseId,
          duration_minutes: secsToMins(timeLimit),
        }),
      })
      await reloadExams()
      setActiveTab('manage')
      addNotification({
        title: 'New exam added',
        message: `${courseName} has a new exam ready for students.`,
        type: 'exam',
        link: '/exams',
      })
      return true
    } catch (requestError) {
      setServerError(requestError.message)
      return false
    }
  }

  async function handleStart(exam, existingAttempt) {
    try {
      let attempt = existingAttempt
      if (!attempt) {
        if (!window.confirm(`Start ${exam.courseName}? The exam timer will begin immediately.`)) return
        await apiRequest('/attempts/start', {
          method: 'POST',
          body: JSON.stringify({ exam_id: exam.id }),
        })
        const active = await refreshActiveAttempts()
        attempt = active[exam.id]
      } else {
        const active = await refreshActiveAttempts()
        attempt = active[exam.id]
      }
      if (!attempt) throw new Error('Could not load your active attempt. Please refresh and try again.')
      const nextExam = createAttemptExam(exam, attempt.attemptNumber)
      setActiveExam(nextExam)
      setActiveAttempts(prev => ({ ...prev, [exam.id]: attempt }))
      setScreen('exam')
    } catch (requestError) {
      setServerError(requestError.message)
    }
  }

  async function handleSaveProgress(attemptId, answers, currentQuestion) {
    const previousSave = progressSaveQueues.current[attemptId] || Promise.resolve()
    const nextSave = previousSave.catch(() => {}).then(() => apiRequest(`/attempts/${attemptId}`, {
      method: 'PUT',
      body: JSON.stringify({ answers, current_question: currentQuestion }),
    }))
    progressSaveQueues.current[attemptId] = nextSave
    try {
      await nextSave
    } catch (requestError) {
      setServerError(requestError.message)
      throw requestError
    } finally {
      if (progressSaveQueues.current[attemptId] === nextSave) {
        delete progressSaveQueues.current[attemptId]
      }
    }
  }

  async function handleLeave(attemptId, answers, currentQuestion) {
    if (!window.confirm('Leave this exam? Your answers will be saved, but the timer will keep running.')) return
    try {
      await handleSaveProgress(attemptId, answers, currentQuestion)
      await refreshActiveAttempts()
      setActiveExam(null)
      setScreen('list')
    } catch (requestError) {
      setServerError(requestError.message)
    }
  }

  async function handleFinish({ answers, timeTaken }) {
    try {
      setServerError('')
      const response = await apiRequest('/attempts', {
        method: 'POST',
        body: JSON.stringify({
          exam_id: activeExam.id,
          answers,
          time_taken_seconds: timeTaken,
        }),
      })
      const result = {
        ...response.data,
        exam: {
          ...activeExam,
          ...response.data.exam,
          courseName: activeExam.courseName,
        },
      }
      setResults(prev => ({ ...prev, [result.exam.id]: result }))
      setCurrentResult(result)
      setActiveAttempts(prev => {
        const next = { ...prev }
        delete next[activeExam.id]
        return next
      })
      setScreen('results')
      await reloadExams()
      return true
    } catch (requestError) {
      setServerError(requestError.message)
      return false
    }
  }

  async function handleRetake() {
    const latest = exams.find(item => item.id === activeExam.id) || activeExam
    setScreen('list')
    await handleStart(latest, null)
  }

  function handleBack() {
    setActiveExam(null)
    setScreen('list')
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageTitle}>Course Exams</div>
      {serverError && <Alert severity="error">{serverError}</Alert>}
      {error && <Alert severity="error">{error}</Alert>}
      {coursesError && <Alert severity="error">{coursesError}</Alert>}
      {loading && <Alert severity="info">Loading exams...</Alert>}

      {canManageExams && screen === 'list' && (
        <div className={styles.tabRow}>
          <button
            className={[styles.tab, activeTab === 'manage' ? styles.active : ''].join(' ')}
            onClick={() => setActiveTab('manage')}
            type="button"
          >
            Manage Exams
          </button>
        </div>
      )}

      {canManageExams && activeTab === 'manage' && screen === 'list' && (
        <>
          <AddExamForm onAdd={handleAddExam} courses={courses} darkMode={darkMode} />
          <ExamManager exams={exams} onUpdate={handleExamUpdate} onAddQuestion={handleAddQuestion} darkMode={darkMode} />
        </>
      )}

      {!canManageExams && activeTab === 'take' && screen === 'list' && (
        exams.length
          ? <ExamList exams={exams} onStart={handleStart} results={results} activeAttempts={activeAttempts} darkMode={darkMode} />
          : <Alert severity="info">No exams are available yet.</Alert>
      )}

      {screen === 'exam' && activeExam && (
        <ExamScreen
          key={`${activeExam.id}-${activeExam.attemptNumber}`}
          exam={activeExam}
          attempt={activeAttempts[activeExam.id]}
          onFinish={handleFinish}
          onSave={handleSaveProgress}
          onLeave={handleLeave}
          darkMode={darkMode}
        />
      )}

      {screen === 'results' && currentResult && (
        <ResultsScreen
          result={currentResult}
          onRetake={handleRetake}
          onBack={handleBack}
          darkMode={darkMode}
        />
      )}
    </div>
  )
}
