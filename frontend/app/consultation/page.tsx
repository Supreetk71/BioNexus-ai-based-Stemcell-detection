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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Video,
  Phone,
  MessageCircle,
  Calendar,
  Clock,
  User,
  Stethoscope,
  Star,
  MapPin,
  CheckCircle,
  AlertCircle,
  Camera,
  Mic,
  MicOff,
  VideoOff,
  Settings,
  Share2,
  Download,
  Send,
  FileText,
  Heart,
  Shield,
  Zap
} from "lucide-react"

interface Doctor {
  id: string
  name: string
  specialty: string
  rating: number
  experience: string
  avatar: string
  isOnline: boolean
  nextAvailable: string
  languages: string[]
  consultationFee: number
  bio: string
  qualifications: string[]
}

interface Consultation {
  id: string
  doctorId: string
  patientId: string
  date: string
  time: string
  duration: number
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled'
  type: 'video' | 'audio' | 'chat'
  notes: string
  prescription?: string
  followUp?: string
}

const doctors: Doctor[] = [
  {
    id: "1",
    name: "Dr. Sarah Mitchell",
    specialty: "Cardiologist",
    rating: 4.9,
    experience: "12 years",
    avatar: "/placeholder-user.jpg",
    isOnline: true,
    nextAvailable: "Available now",
    languages: ["English", "Spanish"],
    consultationFee: 150,
    bio: "Board-certified cardiologist with expertise in preventive cardiology and heart disease management.",
    qualifications: ["MD, Cardiology", "Board Certified", "Fellowship in Interventional Cardiology"]
  },
  {
    id: "2",
    name: "Dr. Michael Chen",
    specialty: "Neurologist",
    rating: 4.8,
    experience: "15 years",
    avatar: "/placeholder-user.jpg",
    isOnline: false,
    nextAvailable: "Tomorrow 2:00 PM",
    languages: ["English", "Mandarin"],
    consultationFee: 180,
    bio: "Specialist in neurological disorders with focus on stroke prevention and treatment.",
    qualifications: ["MD, Neurology", "PhD Neuroscience", "Board Certified"]
  },
  {
    id: "3",
    name: "Dr. Emily Rodriguez",
    specialty: "Oncologist",
    rating: 4.9,
    experience: "10 years",
    avatar: "/placeholder-user.jpg",
    isOnline: true,
    nextAvailable: "Available now",
    languages: ["English", "Spanish", "Portuguese"],
    consultationFee: 200,
    bio: "Medical oncologist specializing in blood cancers and stem cell transplantation.",
    qualifications: ["MD, Oncology", "Fellowship in Hematology", "Board Certified"]
  },
  {
    id: "4",
    name: "Dr. James Wilson",
    specialty: "General Practitioner",
    rating: 4.7,
    experience: "8 years",
    avatar: "/placeholder-user.jpg",
    isOnline: true,
    nextAvailable: "Available now",
    languages: ["English"],
    consultationFee: 100,
    bio: "Family medicine physician with comprehensive approach to patient care.",
    qualifications: ["MD, Family Medicine", "Board Certified", "Diplomate ABFM"]
  }
]

const consultations: Consultation[] = [
  {
    id: "1",
    doctorId: "1",
    patientId: "user1",
    date: "2024-01-20",
    time: "10:00 AM",
    duration: 30,
    status: "scheduled",
    type: "video",
    notes: "Follow-up consultation for heart health assessment"
  },
  {
    id: "2",
    doctorId: "3",
    patientId: "user1",
    date: "2024-01-18",
    time: "2:00 PM",
    duration: 45,
    status: "completed",
    type: "video",
    notes: "Initial consultation for stem cell therapy options",
    prescription: "Prescribed medication for immune support",
    followUp: "Follow-up in 2 weeks"
  }
]

export default function ConsultationPage() {
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null)
  const [isInCall, setIsInCall] = useState(false)
  const [isVideoOn, setIsVideoOn] = useState(true)
  const [isMicOn, setIsMicOn] = useState(true)
  const [currentTab, setCurrentTab] = useState("doctors")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedSpecialty, setSelectedSpecialty] = useState("all")
  const [consultationNotes, setConsultationNotes] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const router = useRouter()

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

  const specialties = ["all", "Cardiologist", "Neurologist", "Oncologist", "General Practitioner"]

  const filteredDoctors = doctors.filter(doctor => {
    const matchesSearch = doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.specialty.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSpecialty = selectedSpecialty === "all" || doctor.specialty === selectedSpecialty
    return matchesSearch && matchesSpecialty
  })

  const startConsultation = (doctor: Doctor) => {
    setSelectedDoctor(doctor)
    setIsInCall(true)
  }

  const endConsultation = () => {
    setIsInCall(false)
    setSelectedDoctor(null)
    setIsVideoOn(true)
    setIsMicOn(true)
  }

  const downloadReport = (consultationId: string) => {
    const consultation = consultations.find(c => c.id === consultationId)
    if (!consultation) return

    const doctor = doctors.find(d => d.id === consultation.doctorId)
    const reportData = {
      consultationId: consultation.id,
      doctor: doctor?.name,
      specialty: doctor?.specialty,
      date: consultation.date,
      time: consultation.time,
      duration: consultation.duration,
      status: consultation.status,
      type: consultation.type,
      notes: consultation.notes,
      prescription: consultation.prescription,
      followUp: consultation.followUp
    }

    const dataStr = JSON.stringify(reportData, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr)

    const exportFileDefaultName = `consultation-report-${consultation.date}.json`

    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  const shareConsultation = (consultationId: string) => {
    const consultation = consultations.find(c => c.id === consultationId)
    if (!consultation) return

    const doctor = doctors.find(d => d.id === consultation.doctorId)
    const shareText = `Consultation Report\n\nDoctor: ${doctor?.name}\nSpecialty: ${doctor?.specialty}\nDate: ${consultation.date}\nTime: ${consultation.time}\nDuration: ${consultation.duration} minutes\nStatus: ${consultation.status}\n\nNotes: ${consultation.notes || 'No notes available'}`

    if (navigator.share) {
      navigator.share({
        title: 'Consultation Report',
        text: shareText,
        url: window.location.href
      })
    } else {
      navigator.clipboard.writeText(shareText).then(() => {
        alert('Consultation details copied to clipboard!')
      })
    }
  }

  const rateDoctor = (doctorId: string) => {
    const rating = prompt('Please rate this doctor (1-5 stars):')
    if (rating && parseInt(rating) >= 1 && parseInt(rating) <= 5) {
      alert(`Thank you for rating! You gave ${rating} stars.`)
    }
  }

  const saveConsultationNotes = () => {
    if (consultationNotes.trim()) {
      alert('Consultation notes saved successfully!')
      setConsultationNotes('')
    }
  }

  const callEmergency = () => {
    if (confirm('Are you sure you want to call emergency services? This should only be used for life-threatening emergencies.')) {
      window.open('tel:911')
    }
  }

  const connectUrgentCare = () => {
    alert('Connecting you to urgent care services...')
    // In a real implementation, this would connect to urgent care
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'text-blue-600 bg-blue-100'
      case 'ongoing': return 'text-green-600 bg-green-100'
      case 'completed': return 'text-gray-600 bg-gray-100'
      case 'cancelled': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  if (isInCall && selectedDoctor) {
    return (
      <main className="min-h-screen bg-black">
        <Navbar />

        {/* Video Call Interface */}
        <div className="flex flex-col h-screen">
          {/* Main Video Area */}
          <div className="flex-1 relative bg-gray-900">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-white">
                <div className="w-32 h-32 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="h-16 w-16" />
                </div>
                <h2 className="text-2xl font-bold">{selectedDoctor.name}</h2>
                <p className="text-gray-300">{selectedDoctor.specialty}</p>
                <Badge className="mt-2 bg-green-600">Connected</Badge>
              </div>
            </div>

            {/* User Video (Small) */}
            <div className="absolute top-4 right-4 w-48 h-36 bg-gray-800 rounded-lg border-2 border-white">
              <div className="w-full h-full flex items-center justify-center">
                {isVideoOn ? (
                  <div className="w-full h-full bg-gray-700 rounded-lg flex items-center justify-center">
                    <User className="h-8 w-8 text-white" />
                  </div>
                ) : (
                  <div className="w-full h-full bg-gray-900 rounded-lg flex items-center justify-center">
                    <VideoOff className="h-8 w-8 text-white" />
                  </div>
                )}
              </div>
            </div>

            {/* Call Controls */}
            <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
              <div className="flex items-center space-x-4 bg-gray-800 rounded-full px-6 py-4">
                <Button
                  size="lg"
                  variant={isMicOn ? "default" : "destructive"}
                  className="rounded-full"
                  onClick={() => setIsMicOn(!isMicOn)}
                >
                  {isMicOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
                </Button>

                <Button
                  size="lg"
                  variant={isVideoOn ? "default" : "destructive"}
                  className="rounded-full"
                  onClick={() => setIsVideoOn(!isVideoOn)}
                >
                  {isVideoOn ? <Camera className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full"
                >
                  <Settings className="h-5 w-5" />
                </Button>

                <Button
                  size="lg"
                  variant="destructive"
                  className="rounded-full"
                  onClick={endConsultation}
                >
                  <Phone className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Chat Sidebar */}
          <div className="absolute right-0 top-0 h-full w-80 bg-white border-l border-gray-200 transform translate-x-full transition-transform duration-300 hover:translate-x-0">
            <div className="p-4 border-b">
              <h3 className="font-semibold">Consultation Notes</h3>
            </div>
            <div className="p-4">
              <Textarea
                placeholder="Add consultation notes..."
                value={consultationNotes}
                onChange={(e) => setConsultationNotes(e.target.value)}
                rows={6}
                className="mb-4"
              />
              <Button className="w-full">
                <Send className="mr-2 h-4 w-4" />
                Save Notes
              </Button>
            </div>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-blue-100 text-blue-700 hover:bg-blue-200">
            Telemedicine Platform
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
            Doctor Consultation
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Connect with qualified doctors for video consultations, health assessments, and medical advice
          </p>
        </div>

        <Tabs value={currentTab} onValueChange={setCurrentTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="doctors">Find Doctors</TabsTrigger>
            <TabsTrigger value="consultations">My Consultations</TabsTrigger>
            <TabsTrigger value="emergency">Emergency</TabsTrigger>
          </TabsList>

          {/* Find Doctors Tab */}
          <TabsContent value="doctors" className="space-y-6">
            {/* Search and Filters */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Search doctors by name or specialty..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <select
                    value={selectedSpecialty}
                    onChange={(e) => setSelectedSpecialty(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-md"
                  >
                    {specialties.map(specialty => (
                      <option key={specialty} value={specialty}>
                        {specialty === "all" ? "All Specialties" : specialty}
                      </option>
                    ))}
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* Doctors Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDoctors.map((doctor) => (
                <Card key={doctor.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={doctor.avatar} />
                          <AvatarFallback>{doctor.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <div>
                          <CardTitle className="text-lg">{doctor.name}</CardTitle>
                          <p className="text-sm text-gray-600">{doctor.specialty}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center space-x-1 mb-1">
                          <Star className="h-4 w-4 text-yellow-400 fill-current" />
                          <span className="text-sm font-medium">{doctor.rating}</span>
                        </div>
                        <Badge className={doctor.isOnline ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}>
                          {doctor.isOnline ? "Online" : "Offline"}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <p className="text-sm text-gray-600 line-clamp-2">{doctor.bio}</p>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Experience</span>
                        <span className="font-medium">{doctor.experience}</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Consultation Fee</span>
                        <span className="font-medium">${doctor.consultationFee}</span>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Next Available</span>
                        <span className="font-medium text-green-600">{doctor.nextAvailable}</span>
                      </div>

                      <div className="flex flex-wrap gap-1 mt-2">
                        {doctor.languages.map((lang, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {lang}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2 mt-4">
                      <Button
                        className="flex-1"
                        onClick={() => startConsultation(doctor)}
                        disabled={!doctor.isOnline}
                      >
                        <Video className="mr-2 h-4 w-4" />
                        Start Video Call
                      </Button>
                      <Button variant="outline" className="flex-1">
                        <MessageCircle className="mr-2 h-4 w-4" />
                        Chat
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* My Consultations Tab */}
          <TabsContent value="consultations" className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              {consultations.map((consultation) => {
                const doctor = doctors.find(d => d.id === consultation.doctorId)
                return (
                  <Card key={consultation.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={doctor?.avatar} />
                            <AvatarFallback>{doctor?.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-semibold">{doctor?.name}</h3>
                            <p className="text-sm text-gray-600">{doctor?.specialty}</p>
                            <p className="text-sm text-gray-500">{consultation.date} at {consultation.time}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge className={getStatusColor(consultation.status)}>
                            {consultation.status}
                          </Badge>
                          <p className="text-sm text-gray-600 mt-1">{consultation.duration} minutes</p>
                        </div>
                      </div>

                      {consultation.notes && (
                        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                          <h4 className="font-medium mb-2">Consultation Notes</h4>
                          <p className="text-sm text-gray-600">{consultation.notes}</p>
                        </div>
                      )}

                      {consultation.prescription && (
                        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                          <h4 className="font-medium mb-2 text-blue-800">Prescription</h4>
                          <p className="text-sm text-blue-700">{consultation.prescription}</p>
                        </div>
                      )}

                      {consultation.followUp && (
                        <div className="mt-4 p-3 bg-green-50 rounded-lg">
                          <h4 className="font-medium mb-2 text-green-800">Follow-up</h4>
                          <p className="text-sm text-green-700">{consultation.followUp}</p>
                        </div>
                      )}

                      <div className="flex gap-2 mt-4">
                        <Button variant="outline" size="sm" onClick={() => downloadReport(consultation.id)}>
                          <Download className="mr-2 h-4 w-4" />
                          Download Report
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => shareConsultation(consultation.id)}>
                          <Share2 className="mr-2 h-4 w-4" />
                          Share
                        </Button>
                        {consultation.status === 'completed' && (
                          <Button variant="outline" size="sm" onClick={() => rateDoctor(consultation.doctorId)}>
                            <Star className="mr-2 h-4 w-4" />
                            Rate Doctor
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </TabsContent>

          {/* Emergency Tab */}
          <TabsContent value="emergency" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-red-200 bg-red-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-800">
                    <AlertCircle className="h-5 w-5" />
                    Emergency Consultation
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-red-700 mb-4">
                    For immediate medical emergencies, call emergency services or visit the nearest hospital.
                  </p>
                  <Button className="w-full bg-red-600 hover:bg-red-700" onClick={callEmergency}>
                    <Phone className="mr-2 h-4 w-4" />
                    Call Emergency: 911
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-yellow-200 bg-yellow-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-yellow-800">
                    <Clock className="h-5 w-5" />
                    Urgent Care
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-yellow-700 mb-4">
                    For non-emergency urgent medical issues that need immediate attention.
                  </p>
                  <Button className="w-full bg-yellow-600 hover:bg-yellow-700" onClick={connectUrgentCare}>
                    <Video className="mr-2 h-4 w-4" />
                    Connect to Urgent Care
                  </Button>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Emergency Contacts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Heart className="h-8 w-8 text-red-600 mx-auto mb-2" />
                    <h3 className="font-semibold">Emergency Services</h3>
                    <p className="text-2xl font-bold text-red-600">911</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Shield className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <h3 className="font-semibold">Poison Control</h3>
                    <p className="text-2xl font-bold text-blue-600">1-800-222-1222</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Zap className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <h3 className="font-semibold">Crisis Hotline</h3>
                    <p className="text-2xl font-bold text-green-600">988</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Features */}
        <Card className="mt-12">
          <CardHeader>
            <CardTitle>Platform Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="bg-blue-100 p-4 rounded-full w-fit mx-auto mb-4">
                  <Video className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="font-semibold mb-2">HD Video Consultations</h3>
                <p className="text-sm text-gray-600">
                  High-quality video calls with medical professionals from anywhere
                </p>
              </div>
              <div className="text-center">
                <div className="bg-green-100 p-4 rounded-full w-fit mx-auto mb-4">
                  <FileText className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">Digital Prescriptions</h3>
                <p className="text-sm text-gray-600">
                  Receive digital prescriptions and medical reports instantly
                </p>
              </div>
              <div className="text-center">
                <div className="bg-purple-100 p-4 rounded-full w-fit mx-auto mb-4">
                  <Shield className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="font-semibold mb-2">Secure & Private</h3>
                <p className="text-sm text-gray-600">
                  HIPAA-compliant platform ensuring your medical data privacy
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
