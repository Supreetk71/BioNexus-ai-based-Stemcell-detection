"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { auth as firebaseAuth } from "@/lib/firebaseConfig"
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Heart,
  Brain,
  Activity,
  Shield,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Stethoscope,
  FileText,
  Download,
  Share2,
  Calendar,
  User
} from "lucide-react"

interface HealthAssessment {
  id: string
  date: string
  overallScore: number
  riskLevel: 'low' | 'medium' | 'high'
  recommendations: string[]
  symptoms: string[]
  lifestyle: {
    exercise: number
    diet: number
    sleep: number
    stress: number
  }
}

const healthCategories = [
  {
    icon: Heart,
    title: "Cardiovascular Health",
    description: "Heart and blood vessel health assessment",
    color: "text-red-600",
    bgColor: "bg-red-50"
  },
  {
    icon: Brain,
    title: "Neurological Health",
    description: "Brain and nervous system health evaluation",
    color: "text-blue-600",
    bgColor: "bg-blue-50"
  },
  {
    icon: Activity,
    title: "Physical Fitness",
    description: "Overall physical condition and fitness level",
    color: "text-green-600",
    bgColor: "bg-green-50"
  },
  {
    icon: Shield,
    title: "Immune System",
    description: "Immune function and disease resistance",
    color: "text-purple-600",
    bgColor: "bg-purple-50"
  }
]

const riskFactors = [
  { factor: "Family History", weight: 0.3, description: "Genetic predisposition to diseases" },
  { factor: "Lifestyle", weight: 0.25, description: "Diet, exercise, smoking, alcohol consumption" },
  { factor: "Age & Gender", weight: 0.2, description: "Age-related risk factors and gender-specific risks" },
  { factor: "Environmental", weight: 0.15, description: "Exposure to toxins, pollution, workplace hazards" },
  { factor: "Medical History", weight: 0.1, description: "Previous illnesses and chronic conditions" }
]

const recommendations = [
  {
    category: "Immediate Actions",
    priority: "high",
    items: [
      "Schedule annual physical examination",
      "Start regular cardiovascular exercise (30 min/day)",
      "Reduce processed food intake",
      "Get 7-8 hours of quality sleep nightly"
    ]
  },
  {
    category: "Preventive Measures",
    priority: "medium",
    items: [
      "Consider genetic testing for inherited conditions",
      "Implement stress management techniques",
      "Regular health screenings based on age",
      "Maintain healthy weight and BMI"
    ]
  },
  {
    category: "Long-term Health",
    priority: "low",
    items: [
      "Develop sustainable exercise routine",
      "Build strong social support network",
      "Stay updated with vaccinations",
      "Consider preventive supplements"
    ]
  }
]

export default function HealthAssessmentPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [assessment, setAssessment] = useState<HealthAssessment | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const router = useRouter()
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    weight: '',
    height: '',
    medicalHistory: '',
    familyHistory: '',
    lifestyle: '',
    symptoms: '',
    medications: '',
    allergies: ''
  })

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    if (typeof window !== "undefined" && firebaseAuth) {
      unsubscribe = onAuthStateChanged(firebaseAuth, (user: FirebaseUser | null) => {
        if (user) {
          setIsAuthenticated(true)
        } else {
          setIsAuthenticated(false)
          router.push('/login')
        }
        setIsLoading(false)
      });
    }

    return () => { if (unsubscribe) unsubscribe(); };
  }, [router])

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </main>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const calculateHealthScore = () => {
    // Simulate AI health assessment calculation
    const baseScore = 75
    const ageFactor = parseInt(formData.age) > 50 ? -10 : 0
    const lifestyleFactor = formData.lifestyle.includes('exercise') ? 15 : -5
    const medicalFactor = formData.medicalHistory ? -20 : 10

    return Math.max(0, Math.min(100, baseScore + ageFactor + lifestyleFactor + medicalFactor))
  }

  const getRiskLevel = (score: number) => {
    if (score >= 80) return 'low'
    if (score >= 60) return 'medium'
    return 'high'
  }

  const generateAssessment = () => {
    const score = calculateHealthScore()
    const riskLevel = getRiskLevel(score)

    const newAssessment: HealthAssessment = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      overallScore: score,
      riskLevel,
      recommendations: [
        "Schedule regular health checkups",
        "Maintain balanced diet with fruits and vegetables",
        "Engage in regular physical activity",
        "Manage stress through relaxation techniques"
      ],
      symptoms: formData.symptoms.split(',').filter(s => s.trim()),
      lifestyle: {
        exercise: 70,
        diet: 65,
        sleep: 80,
        stress: 45
      }
    }

    setAssessment(newAssessment)
    setCurrentStep(3)
  }

  const downloadReport = () => {
    if (!assessment) return

    const reportData = {
      assessmentId: assessment.id,
      date: assessment.date,
      overallScore: assessment.overallScore,
      riskLevel: assessment.riskLevel,
      recommendations: assessment.recommendations,
      symptoms: assessment.symptoms,
      lifestyle: assessment.lifestyle,
      personalInfo: {
        age: formData.age,
        gender: formData.gender,
        weight: formData.weight,
        height: formData.height
      }
    }

    const dataStr = JSON.stringify(reportData, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr)

    const exportFileDefaultName = `health-assessment-${assessment.date}.json`

    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  const shareWithDoctor = () => {
    if (!assessment) return

    const shareText = `Health Assessment Report\n\nOverall Score: ${assessment.overallScore}\nRisk Level: ${assessment.riskLevel.toUpperCase()}\nDate: ${assessment.date}\n\nRecommendations:\n${assessment.recommendations.map(rec => `• ${rec}`).join('\n')}`

    if (navigator.share) {
      navigator.share({
        title: 'Health Assessment Report',
        text: shareText,
        url: window.location.href
      })
    } else {
      navigator.clipboard.writeText(shareText).then(() => {
        alert('Assessment details copied to clipboard!')
      })
    }
  }

  const scheduleFollowUp = () => {
    // Redirect to consultation page for scheduling
    window.location.href = '/consultation'
  }

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'high': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-blue-100 text-blue-700 hover:bg-blue-200">
            AI Health Assessment
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
            Self Disease Predictive Analysis
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Get personalized health insights and early disease risk assessment using advanced AI analysis
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4 mb-4">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep >= step
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-600'
                  }`}>
                  {step}
                </div>
                {step < 3 && (
                  <div className={`w-16 h-1 mx-2 ${currentStep > step ? 'bg-blue-600' : 'bg-gray-200'
                    }`} />
                )}
              </div>
            ))}
          </div>
          <div className="text-center text-sm text-gray-600">
            {currentStep === 1 && "Personal Information"}
            {currentStep === 2 && "Health History"}
            {currentStep === 3 && "Assessment Results"}
          </div>
        </div>

        {/* Step 1: Personal Information */}
        {currentStep === 1 && (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => handleInputChange('age', e.target.value)}
                    placeholder="Enter your age"
                  />
                </div>
                <div>
                  <Label htmlFor="gender">Gender</Label>
                  <select
                    id="gender"
                    value={formData.gender}
                    onChange={(e) => handleInputChange('gender', e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    value={formData.weight}
                    onChange={(e) => handleInputChange('weight', e.target.value)}
                    placeholder="Enter your weight"
                  />
                </div>
                <div>
                  <Label htmlFor="height">Height (cm)</Label>
                  <Input
                    id="height"
                    type="number"
                    value={formData.height}
                    onChange={(e) => handleInputChange('height', e.target.value)}
                    placeholder="Enter your height"
                  />
                </div>
              </div>

              <Button
                onClick={() => setCurrentStep(2)}
                className="w-full"
                disabled={!formData.age || !formData.gender}
              >
                Continue to Health History
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Health History */}
        {currentStep === 2 && (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Stethoscope className="h-5 w-5" />
                Health History & Lifestyle
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="medicalHistory">Medical History</Label>
                <Textarea
                  id="medicalHistory"
                  value={formData.medicalHistory}
                  onChange={(e) => handleInputChange('medicalHistory', e.target.value)}
                  placeholder="Any previous illnesses, surgeries, or chronic conditions..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="familyHistory">Family Medical History</Label>
                <Textarea
                  id="familyHistory"
                  value={formData.familyHistory}
                  onChange={(e) => handleInputChange('familyHistory', e.target.value)}
                  placeholder="Any hereditary conditions or diseases in your family..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="lifestyle">Lifestyle Factors</Label>
                <Textarea
                  id="lifestyle"
                  value={formData.lifestyle}
                  onChange={(e) => handleInputChange('lifestyle', e.target.value)}
                  placeholder="Exercise habits, diet, smoking, alcohol consumption, stress levels..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="symptoms">Current Symptoms</Label>
                <Textarea
                  id="symptoms"
                  value={formData.symptoms}
                  onChange={(e) => handleInputChange('symptoms', e.target.value)}
                  placeholder="Any current symptoms or health concerns (separate with commas)..."
                  rows={3}
                />
              </div>

              <div className="flex gap-4">
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep(1)}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button
                  onClick={generateAssessment}
                  className="flex-1"
                >
                  Generate Assessment
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Assessment Results */}
        {currentStep === 3 && assessment && (
          <div className="space-y-8">
            {/* Overall Score */}
            <Card className="max-w-4xl mx-auto">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Health Assessment Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-6">
                  <div className="text-6xl font-bold text-blue-600 mb-2">
                    {assessment.overallScore}
                  </div>
                  <div className="text-xl text-gray-600 mb-4">Overall Health Score</div>
                  <Badge className={`text-lg px-4 py-2 ${getRiskColor(assessment.riskLevel)}`}>
                    {assessment.riskLevel.toUpperCase()} RISK
                  </Badge>
                </div>

                <Progress value={assessment.overallScore} className="h-3 mb-6" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold mb-3">Assessment Date</h3>
                    <p className="text-gray-600">{new Date(assessment.date).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-3">Risk Level</h3>
                    <p className={`font-medium ${getRiskColor(assessment.riskLevel)}`}>
                      {assessment.riskLevel.charAt(0).toUpperCase() + assessment.riskLevel.slice(1)} Risk
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Health Categories */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {healthCategories.map((category, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${category.bgColor}`}>
                        <category.icon className={`h-6 w-6 ${category.color}`} />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{category.title}</CardTitle>
                        <p className="text-sm text-gray-600">{category.description}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Overall Score</span>
                        <span className="font-semibold">{75 + Math.random() * 20}</span>
                      </div>
                      <Progress value={75 + Math.random() * 20} className="h-2" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Risk Factors */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Risk Factor Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {riskFactors.map((factor, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <h4 className="font-medium">{factor.factor}</h4>
                        <p className="text-sm text-gray-600">{factor.description}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold">{(factor.weight * 100).toFixed(0)}%</div>
                        <div className="text-sm text-gray-600">Weight</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Personalized Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {recommendations.map((rec, index) => (
                    <div key={index}>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        {rec.category}
                        <Badge variant={rec.priority === 'high' ? 'destructive' : rec.priority === 'medium' ? 'default' : 'secondary'}>
                          {rec.priority} priority
                        </Badge>
                      </h4>
                      <ul className="space-y-2 ml-4">
                        {rec.items.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span className="text-sm">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700" onClick={downloadReport}>
                <Download className="mr-2 h-4 w-4" />
                Download Report
              </Button>
              <Button size="lg" variant="outline" onClick={shareWithDoctor}>
                <Share2 className="mr-2 h-4 w-4" />
                Share with Doctor
              </Button>
              <Button size="lg" variant="outline" onClick={scheduleFollowUp}>
                <Calendar className="mr-2 h-4 w-4" />
                Schedule Follow-up
              </Button>
            </div>
          </div>
        )}

        {/* Health Tips */}
        <Card className="mt-12">
          <CardHeader>
            <CardTitle>Health & Wellness Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="bg-green-100 p-4 rounded-full w-fit mx-auto mb-4">
                  <Activity className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">Stay Active</h3>
                <p className="text-sm text-gray-600">
                  Regular exercise reduces disease risk and improves overall health
                </p>
              </div>
              <div className="text-center">
                <div className="bg-blue-100 p-4 rounded-full w-fit mx-auto mb-4">
                  <Heart className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="font-semibold mb-2">Heart Health</h3>
                <p className="text-sm text-gray-600">
                  Monitor cardiovascular health with regular checkups and healthy lifestyle
                </p>
              </div>
              <div className="text-center">
                <div className="bg-purple-100 p-4 rounded-full w-fit mx-auto mb-4">
                  <Brain className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="font-semibold mb-2">Mental Wellness</h3>
                <p className="text-sm text-gray-600">
                  Maintain mental health through stress management and social connections
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
