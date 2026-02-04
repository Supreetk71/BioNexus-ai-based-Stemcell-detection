"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Phone, Mail, MapPin, Calendar, Shield, Heart, AlertCircle, CheckCircle, Clock } from "lucide-react"
import type { MatchResult } from "@/lib/ai-matching"

interface ContactOwnerModalProps {
    isOpen: boolean
    onClose: () => void
    match: MatchResult | null
    sampleType: string
}

interface DonorDetails {
    id: string
    name: string
    age: number
    gender: string
    bloodType: string
    hlaTyping: string[]
    location: string
    contactInfo: {
        phone: string
        email: string
        preferredContact: "phone" | "email"
    }
    medicalHistory: string[]
    availability: {
        status: "available" | "busy" | "unavailable"
        nextAvailable: string
    }
    stemCellInfo?: {
        collectionMethod: string
        storageLocation: string
        viability: string
        lastTested: string
    }
    verificationStatus: {
        verified: boolean
        lastVerified: string
        verificationMethod: string
    }
}

export function ContactOwnerModal({ isOpen, onClose, match, sampleType }: ContactOwnerModalProps) {
    const [contactMethod, setContactMethod] = useState<"call" | "email" | "message">("call")
    const [isContacting, setIsContacting] = useState(false)

    if (!match) return null

    // Mock donor details - in real app, this would come from API
    const donorDetails: DonorDetails = {
        id: match.donorId,
        name: `Donor ${match.donorId}`,
        age: Math.floor(Math.random() * 40) + 25,
        gender: Math.random() > 0.5 ? "Male" : "Female",
        bloodType: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"][Math.floor(Math.random() * 8)],
        hlaTyping: ["A*01:01", "A*02:01", "B*07:02", "B*08:01", "C*07:01", "C*07:02"],
        location: "San Francisco, CA",
        contactInfo: {
            phone: `+1 (555) ${Math.floor(Math.random() * 9000) + 1000}`,
            email: `donor${match.donorId.toLowerCase()}@bio-nexsus.com`,
            preferredContact: "phone"
        },
        medicalHistory: ["No significant medical history", "Regular health checkups", "Non-smoker"],
        availability: {
            status: "available",
            nextAvailable: "Immediately"
        },
        stemCellInfo: sampleType === "stem-cells" ? {
            collectionMethod: "Bone Marrow Aspiration",
            storageLocation: "BioNexus Cryogenic Facility",
            viability: "98.5%",
            lastTested: "2024-01-15"
        } : undefined,
        verificationStatus: {
            verified: true,
            lastVerified: "2024-01-10",
            verificationMethod: "Medical Records + Lab Tests"
        }
    }

    const handleContact = async () => {
        setIsContacting(true)

        // Simulate contact process
        await new Promise(resolve => setTimeout(resolve, 2000))

        alert(`Successfully initiated ${contactMethod} with ${donorDetails.name}`)
        setIsContacting(false)
    }

    const getAvailabilityColor = (status: string) => {
        switch (status) {
            case "available": return "bg-green-100 text-green-800 border-green-200"
            case "busy": return "bg-yellow-100 text-yellow-800 border-yellow-200"
            case "unavailable": return "bg-red-100 text-red-800 border-red-200"
            default: return "bg-gray-100 text-gray-800 border-gray-200"
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center space-x-2">
                        <Heart className="h-5 w-5 text-red-500" />
                        <span>Contact Donor - {donorDetails.name}</span>
                    </DialogTitle>
                    <DialogDescription>
                        Detailed donor information and contact options for Match #{match.donorId}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                    {/* Donor Overview */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center justify-between">
                                <span>Donor Overview</span>
                                <Badge className={getAvailabilityColor(donorDetails.availability.status)}>
                                    {donorDetails.availability.status.toUpperCase()}
                                </Badge>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <div className="flex items-center space-x-2">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm font-medium">Age: {donorDetails.age}</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Heart className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm font-medium">Gender: {donorDetails.gender}</span>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center space-x-2">
                                        <Shield className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm font-medium">Blood Type: {donorDetails.bloodType}</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm font-medium">{donorDetails.location}</span>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center space-x-2">
                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                        <span className="text-sm font-medium">Verified: {donorDetails.verificationStatus.verified ? "Yes" : "No"}</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Clock className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm font-medium">Available: {donorDetails.availability.nextAvailable}</span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* HLA Typing */}
                    <Card>
                        <CardHeader>
                            <CardTitle>HLA Typing</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-2">
                                {donorDetails.hlaTyping.map((hla, index) => (
                                    <Badge key={index} variant="outline" className="font-mono">
                                        {hla}
                                    </Badge>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Stem Cell Specific Information */}
                    {donorDetails.stemCellInfo && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Stem Cell Information</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm font-medium">Collection Method</p>
                                        <p className="text-sm text-muted-foreground">{donorDetails.stemCellInfo.collectionMethod}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Storage Location</p>
                                        <p className="text-sm text-muted-foreground">{donorDetails.stemCellInfo.storageLocation}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Viability</p>
                                        <p className="text-sm text-muted-foreground">{donorDetails.stemCellInfo.viability}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Last Tested</p>
                                        <p className="text-sm text-muted-foreground">{donorDetails.stemCellInfo.lastTested}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Medical History */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Medical History</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-1">
                                {donorDetails.medicalHistory.map((item, index) => (
                                    <li key={index} className="flex items-center space-x-2">
                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                        <span className="text-sm">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>

                    {/* Contact Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Contact Information</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex items-center space-x-4">
                                    <Phone className="h-5 w-5 text-muted-foreground" />
                                    <span className="font-mono">{donorDetails.contactInfo.phone}</span>
                                </div>
                                <div className="flex items-center space-x-4">
                                    <Mail className="h-5 w-5 text-muted-foreground" />
                                    <span className="font-mono">{donorDetails.contactInfo.email}</span>
                                </div>
                                <div className="text-sm text-muted-foreground">
                                    Preferred contact method: {donorDetails.contactInfo.preferredContact}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Contact Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Initiate Contact</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex space-x-2">
                                    <Button
                                        variant={contactMethod === "call" ? "default" : "outline"}
                                        onClick={() => setContactMethod("call")}
                                        className="flex-1"
                                    >
                                        <Phone className="mr-2 h-4 w-4" />
                                        Call Now
                                    </Button>
                                    <Button
                                        variant={contactMethod === "email" ? "default" : "outline"}
                                        onClick={() => setContactMethod("email")}
                                        className="flex-1"
                                    >
                                        <Mail className="mr-2 h-4 w-4" />
                                        Send Email
                                    </Button>
                                    <Button
                                        variant={contactMethod === "message" ? "default" : "outline"}
                                        onClick={() => setContactMethod("message")}
                                        className="flex-1"
                                    >
                                        <Heart className="mr-2 h-4 w-4" />
                                        Send Message
                                    </Button>
                                </div>

                                <Separator />

                                <div className="flex space-x-2">
                                    <Button
                                        onClick={handleContact}
                                        disabled={isContacting}
                                        className="flex-1"
                                    >
                                        {isContacting ? (
                                            <>
                                                <Clock className="mr-2 h-4 w-4 animate-spin" />
                                                Connecting...
                                            </>
                                        ) : (
                                            <>
                                                {contactMethod === "call" && <Phone className="mr-2 h-4 w-4" />}
                                                {contactMethod === "email" && <Mail className="mr-2 h-4 w-4" />}
                                                {contactMethod === "message" && <Heart className="mr-2 h-4 w-4" />}
                                                {contactMethod === "call" && "Call Donor"}
                                                {contactMethod === "email" && "Send Email"}
                                                {contactMethod === "message" && "Send Message"}
                                            </>
                                        )}
                                    </Button>
                                    <Button variant="outline" onClick={onClose}>
                                        Close
                                    </Button>
                                </div>

                                <Alert>
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription>
                                        <strong>Important:</strong> All communications are monitored and logged for quality assurance.
                                        Please maintain professional conduct and follow medical protocols during contact.
                                    </AlertDescription>
                                </Alert>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </DialogContent>
        </Dialog>
    )
}
