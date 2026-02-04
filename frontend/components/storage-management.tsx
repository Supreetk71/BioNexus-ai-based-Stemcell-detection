"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
    Database,
    Thermometer,
    Shield,
    Clock,
    MapPin,
    CheckCircle,
    AlertTriangle,
    Save,
    Eye,
    Download
} from "lucide-react"
import { jsPDF } from "jspdf"
import type { MatchResult } from "@/lib/ai-matching"

interface StorageManagementProps {
    isOpen: boolean
    onClose: () => void
    match: MatchResult | null
    sampleType: string
}

interface StorageInfo {
    id: string
    facility: string
    location: string
    temperature: string
    viability: string
    storageDate: string
    expiryDate: string
    status: "active" | "expired" | "transferred"
    notes: string
}

export function StorageManagement({ isOpen, onClose, match, sampleType }: StorageManagementProps) {
    const [isStoring, setIsStoring] = useState(false)
    const [storageNotes, setStorageNotes] = useState("")
    const [storageLocation, setStorageLocation] = useState("BioNexus Cryogenic Facility - Bay Area")
    const [storageInfo, setStorageInfo] = useState<StorageInfo | null>(null)

    if (!match) return null

    const handleStoreCells = async () => {
        setIsStoring(true)

        // Simulate storage process
        await new Promise(resolve => setTimeout(resolve, 2000))

        const newStorageInfo: StorageInfo = {
            id: `STORAGE-${Date.now()}`,
            facility: storageLocation,
            location: "Cryogenic Vault A-12",
            temperature: "-196°C",
            viability: "98.5%",
            storageDate: new Date().toISOString(),
            expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year
            status: "active",
            notes: storageNotes
        }

        setStorageInfo(newStorageInfo)
        setIsStoring(false)
        alert("Cells successfully stored in cryogenic facility!")
    }

    const handleDownloadCertificate = () => {
        if (!storageInfo) return

        const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })
        
        // BioNexus Header
        doc.setFont("helvetica", "bold")
        doc.setFontSize(24)
        doc.setTextColor(0, 102, 204) // Blue color for BioNexus branding
        doc.text("BioNexus Cryogenic Solutions", 105, 20, { align: "center" })
        
        // Simulated Logo (using text and icon-like symbols)
        doc.setFontSize(12)
        doc.setTextColor(0, 0, 0)
        doc.text("🔬", 20, 15) // Placeholder for science icon
        doc.text("🧬", 190, 15) // Placeholder for DNA icon
        
        // Certificate Title
        doc.setFont("helvetica", "bold")
        doc.setFontSize(18)
        doc.setTextColor(0, 0, 0)
        doc.text("Certificate of Cell Storage", 105, 40, { align: "center" })
        
        // Subtitle
        doc.setFont("helvetica", "normal")
        doc.setFontSize(12)
        doc.setTextColor(100, 100, 100)
        doc.text("Certified Storage of Biological Samples", 105, 48, { align: "center" })
        
        // Border Decoration
        doc.setLineWidth(0.5)
        doc.setDrawColor(0, 102, 204)
        doc.rect(10, 10, 190, 277) // Outer border
        doc.setLineWidth(0.2)
        doc.setDrawColor(200, 200, 200)
        doc.rect(15, 60, 180, 200) // Inner content border
        
        // Storage Details
        doc.setFont("helvetica", "bold")
        doc.setFontSize(12)
        doc.setTextColor(0, 0, 0)
        let yPos = 70
        const labelWidth = 50
        const valueWidth = 120

        const details = [
            { label: "Donor ID:", value: match.donorId, icon: "🩺" },
            { label: "Sample Type:", value: sampleType, icon: "🧪" },
            { label: "Storage ID:", value: storageInfo.id, icon: "📂" },
            { label: "Facility:", value: storageInfo.facility, icon: "🏢" },
            { label: "Location:", value: storageInfo.location, icon: "📍" },
            { label: "Temperature:", value: storageInfo.temperature, icon: "🌡️" },
            { label: "Viability:", value: storageInfo.viability, icon: "🛡️" },
            { label: "Storage Date:", value: new Date(storageInfo.storageDate).toLocaleString(), icon: "📅" },
            { label: "Expiry Date:", value: new Date(storageInfo.expiryDate).toLocaleString(), icon: "⏳" },
            { label: "Status:", value: storageInfo.status.toUpperCase(), icon: "✅" }
        ]

        details.forEach(({ label, value, icon }) => {
            doc.setFont("helvetica", "normal")
            doc.setFontSize(10)
            doc.text(icon, 20, yPos) // Icon placeholder
            doc.setFont("helvetica", "bold")
            doc.text(label, 25, yPos)
            doc.setFont("helvetica", "normal")
            doc.text(value, 25 + labelWidth, yPos, { maxWidth: valueWidth })
            yPos += 10
        })

        // Notes Section
        doc.setFont("helvetica", "bold")
        doc.setFontSize(12)
        doc.text("Notes:", 20, yPos)
        doc.setFont("helvetica", "normal")
        doc.setFontSize(10)
        yPos += 10
        doc.text(storageInfo.notes || "No notes provided", 20, yPos, { maxWidth: 170 })

        // Footer
        yPos += 30
        doc.setFontSize(10)
        doc.setTextColor(100, 100, 100)
        doc.text("This certificate verifies that the biological samples have been stored in accordance with BioNexus protocols.", 105, yPos, { align: "center", maxWidth: 170 })
        doc.text("BioNexus Cryogenic Facility | www.bionexus.com | Certified on: " + new Date().toLocaleDateString(), 105, yPos + 10, { align: "center" })

        // Save the PDF
        doc.save(`BioNexus_Storage_Certificate_${storageInfo.id}.pdf`)
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case "active": return "bg-green-100 text-green-800 border-green-200"
            case "expired": return "bg-red-100 text-red-800 border-red-200"
            case "transferred": return "bg-blue-100 text-blue-800 border-blue-200"
            default: return "bg-gray-100 text-gray-800 border-gray-200"
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center space-x-2">
                        <Database className="h-5 w-5 text-blue-500" />
                        <span>Cell Storage Management</span>
                    </DialogTitle>
                    <DialogDescription>
                        Store and manage {sampleType} cells for Donor {match.donorId}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                    {!storageInfo ? (
                        // Storage Form
                        <Card>
                            <CardHeader>
                                <CardTitle>Store Cells</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="location">Storage Facility</Label>
                                    <Input
                                        id="location"
                                        value={storageLocation}
                                        onChange={(e) => setStorageLocation(e.target.value)}
                                        placeholder="Enter storage facility name"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="notes">Storage Notes</Label>
                                    <Textarea
                                        id="notes"
                                        value={storageNotes}
                                        onChange={(e) => setStorageNotes(e.target.value)}
                                        placeholder="Enter any special storage requirements or notes..."
                                        rows={4}
                                    />
                                </div>

                                <Alert>
                                    <AlertTriangle className="h-4 w-4" />
                                    <AlertDescription>
                                        <strong>Important:</strong> Ensure all cells are properly processed and tested before storage.
                                        Storage will be maintained at -196°C in liquid nitrogen.
                                    </AlertDescription>
                                </Alert>

                                <div className="flex space-x-2">
                                    <Button
                                        onClick={handleStoreCells}
                                        disabled={isStoring}
                                        className="flex-1"
                                    >
                                        {isStoring ? (
                                            <>
                                                <Database className="mr-2 h-4 w-4 animate-spin" />
                                                Storing Cells...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="mr-2 h-4 w-4" />
                                                Store Cells
                                            </>
                                        )}
                                    </Button>
                                    <Button variant="outline" onClick={onClose}>
                                        Cancel
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ) : (
                        // Storage Information Display
                        <div className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center justify-between">
                                        <span>Storage Information</span>
                                        <Badge className={getStatusColor(storageInfo.status)}>
                                            {storageInfo.status.toUpperCase()}
                                        </Badge>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-3">
                                            <div className="flex items-center space-x-2">
                                                <Database className="h-4 w-4 text-muted-foreground" />
                                                <span className="text-sm font-medium">Storage ID: {storageInfo.id}</span>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                                <span className="text-sm font-medium">Facility: {storageInfo.facility}</span>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                                <span className="text-sm font-medium">Location: {storageInfo.location}</span>
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <div className="flex items-center space-x-2">
                                                <Thermometer className="h-4 w-4 text-muted-foreground" />
                                                <span className="text-sm font-medium">Temperature: {storageInfo.temperature}</span>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <Shield className="h-4 w-4 text-muted-foreground" />
                                                <span className="text-sm font-medium">Viability: {storageInfo.viability}</span>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                <Clock className="h-4 w-4 text-muted-foreground" />
                                                <span className="text-sm font-medium">Stored: {new Date(storageInfo.storageDate).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Storage Details</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div>
                                            <Label className="text-sm font-medium">Storage Notes</Label>
                                            <p className="text-sm text-muted-foreground mt-1">{storageInfo.notes || "No notes provided"}</p>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <Label className="text-sm font-medium">Storage Date</Label>
                                                <p className="text-sm text-muted-foreground">{new Date(storageInfo.storageDate).toLocaleString()}</p>
                                            </div>
                                            <div>
                                                <Label className="text-sm font-medium">Expiry Date</Label>
                                                <p className="text-sm text-muted-foreground">{new Date(storageInfo.expiryDate).toLocaleString()}</p>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Storage Actions</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex space-x-2">
                                        <Button variant="outline" className="flex-1">
                                            <Eye className="mr-2 h-4 w-4" />
                                            View Storage Log
                                        </Button>
                                        <Button variant="outline" className="flex-1" onClick={handleDownloadCertificate}>
                                            <Download className="mr-2 h-4 w-4" />
                                            Download Certificate
                                        </Button>
                                        <Button variant="outline" className="flex-1">
                                            <Database className="mr-2 h-4 w-4" />
                                            Transfer Cells
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>

                            <Alert>
                                <CheckCircle className="h-4 w-4" />
                                <AlertDescription>
                                    <strong>Storage Complete:</strong> Cells have been successfully stored in the cryogenic facility.
                                    Regular monitoring and viability testing will be performed according to protocol.
                                </AlertDescription>
                            </Alert>

                            <div className="flex justify-end">
                                <Button onClick={onClose}>
                                    Close
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}