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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    Heart,
    Shield,
    DollarSign,
    Users,
    Phone,
    Mail,
    MapPin,
    Globe,
    FileText,
    Download,
    ExternalLink,
    CheckCircle,
    AlertCircle,
    Star,
    Calendar,
    Clock,
    User,
    Building,
    HandHeart,
    PiggyBank,
    CreditCard,
    Banknote,
    Gift,
    Award,
    Target,
    TrendingUp
} from "lucide-react"

interface InsuranceProvider {
    id: string
    name: string
    type: 'government' | 'private' | 'nonprofit'
    coverage: string
    eligibility: string[]
    contactInfo: {
        phone: string
        email: string
        website: string
        address: string
    }
    rating: number
    coverageAmount: string
    applicationProcess: string
    documentsRequired: string[]
    processingTime: string
}

interface NGO {
    id: string
    name: string
    focus: string
    description: string
    services: string[]
    eligibility: string[]
    contactInfo: {
        phone: string
        email: string
        website: string
        address: string
    }
    rating: number
    fundingAvailable: string
    applicationProcess: string
    documentsRequired: string[]
    processingTime: string
    logo: string
}

interface GrantProgram {
    id: string
    name: string
    organization: string
    amount: string
    description: string
    eligibility: string[]
    deadline: string
    applicationProcess: string
    documentsRequired: string[]
    website: string
    contactInfo: {
        phone: string
        email: string
    }
}

const insuranceProviders: InsuranceProvider[] = [
    {
        id: "1",
        name: "Medicare",
        type: "government",
        coverage: "Stem cell transplants for approved conditions",
        eligibility: ["Age 65+", "Disability", "ESRD", "ALS"],
        contactInfo: {
            phone: "1-800-MEDICARE",
            email: "help@medicare.gov",
            website: "medicare.gov",
            address: "Centers for Medicare & Medicaid Services"
        },
        rating: 4.5,
        coverageAmount: "Up to 80% of approved costs",
        applicationProcess: "Apply through Social Security Administration",
        documentsRequired: ["SSN", "Medical records", "Doctor's recommendation"],
        processingTime: "30-60 days"
    },
    {
        id: "2",
        name: "Medicaid",
        type: "government",
        coverage: "Stem cell therapy for qualifying conditions",
        eligibility: ["Low income", "Disability", "Pregnancy", "Children"],
        contactInfo: {
            phone: "1-800-318-2596",
            email: "help@medicaid.gov",
            website: "medicaid.gov",
            address: "State Medicaid Office"
        },
        rating: 4.3,
        coverageAmount: "Full coverage for eligible patients",
        applicationProcess: "Apply through state Medicaid office",
        documentsRequired: ["Income proof", "Medical records", "ID documents"],
        processingTime: "15-45 days"
    },
    {
        id: "3",
        name: "Blue Cross Blue Shield",
        type: "private",
        coverage: "Stem cell transplants with prior authorization",
        eligibility: ["Policy holders", "Medical necessity"],
        contactInfo: {
            phone: "1-800-521-2227",
            email: "member@bcbs.com",
            website: "bcbs.com",
            address: "Blue Cross Blue Shield Association"
        },
        rating: 4.2,
        coverageAmount: "Varies by plan (60-90%)",
        applicationProcess: "Contact member services for prior authorization",
        documentsRequired: ["Policy number", "Medical records", "Doctor's referral"],
        processingTime: "14-30 days"
    }
]

const ngos: NGO[] = [
    {
        id: "1",
        name: "Be The Match Foundation",
        focus: "Bone marrow and stem cell transplants",
        description: "Leading organization providing financial assistance for bone marrow and stem cell transplants",
        services: ["Financial assistance", "Donor matching", "Patient support", "Transportation aid"],
        eligibility: ["Diagnosed with blood cancer", "Need for stem cell transplant", "Financial hardship"],
        contactInfo: {
            phone: "1-800-627-7692",
            email: "help@bethematch.org",
            website: "bethematch.org",
            address: "500 N 5th St, Minneapolis, MN 55401"
        },
        rating: 4.8,
        fundingAvailable: "Up to $10,000 per patient",
        applicationProcess: "Complete online application with medical documentation",
        documentsRequired: ["Medical diagnosis", "Financial statements", "Insurance denial letter"],
        processingTime: "7-14 days",
        logo: "/placeholder-logo.svg"
    },
    {
        id: "2",
        name: "Leukemia & Lymphoma Society",
        focus: "Blood cancer treatment support",
        description: "Comprehensive support for blood cancer patients including financial assistance",
        services: ["Financial aid", "Patient education", "Support groups", "Research funding"],
        eligibility: ["Blood cancer diagnosis", "Financial need", "US resident"],
        contactInfo: {
            phone: "1-800-955-4572",
            email: "info@lls.org",
            website: "lls.org",
            address: "3 International Dr, Rye Brook, NY 10573"
        },
        rating: 4.7,
        fundingAvailable: "Up to $15,000 per year",
        applicationProcess: "Submit application with medical and financial documentation",
        documentsRequired: ["Diagnosis confirmation", "Income verification", "Treatment plan"],
        processingTime: "10-21 days",
        logo: "/placeholder-logo.svg"
    },
    {
        id: "3",
        name: "National Marrow Donor Program",
        focus: "Stem cell transplant support",
        description: "Supporting patients in need of stem cell transplants with financial and logistical assistance",
        services: ["Financial grants", "Donor search", "Travel assistance", "Care coordination"],
        eligibility: ["Need for stem cell transplant", "Financial hardship", "No insurance coverage"],
        contactInfo: {
            phone: "1-800-627-7692",
            email: "help@nmdp.org",
            website: "nmdp.org",
            address: "500 N 5th St, Minneapolis, MN 55401"
        },
        rating: 4.6,
        fundingAvailable: "Up to $5,000 per patient",
        applicationProcess: "Contact patient services for application",
        documentsRequired: ["Medical records", "Financial statements", "Treatment plan"],
        processingTime: "14-30 days",
        logo: "/placeholder-logo.svg"
    }
]

const grantPrograms: GrantProgram[] = [
    {
        id: "1",
        name: "Stem Cell Research Foundation Grant",
        organization: "National Institutes of Health",
        amount: "Up to $50,000",
        description: "Research grants for stem cell therapy development and patient assistance",
        eligibility: ["Research institutions", "Clinical trials", "Patient advocacy"],
        deadline: "March 15, 2024",
        applicationProcess: "Submit research proposal through NIH portal",
        documentsRequired: ["Research proposal", "Budget", "Institutional approval"],
        website: "grants.nih.gov",
        contactInfo: {
            phone: "1-800-518-4726",
            email: "grants@nih.gov"
        }
    },
    {
        id: "2",
        name: "Patient Assistance Program",
        organization: "American Cancer Society",
        amount: "Up to $25,000",
        description: "Direct financial assistance for cancer patients including stem cell therapy",
        eligibility: ["Cancer diagnosis", "Financial need", "US resident"],
        deadline: "Ongoing",
        applicationProcess: "Complete online application with supporting documents",
        documentsRequired: ["Medical records", "Financial statements", "Insurance information"],
        website: "cancer.org",
        contactInfo: {
            phone: "1-800-227-2345",
            email: "help@cancer.org"
        }
    }
]

export default function FinancialAssistancePage() {
    const [selectedCategory, setSelectedCategory] = useState("insurance")
    const [searchTerm, setSearchTerm] = useState("")
    const [selectedType, setSelectedType] = useState("all")
    const [isLoading, setIsLoading] = useState(true)
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const router = useRouter()
    const [applicationForm, setApplicationForm] = useState({
        name: "",
        email: "",
        phone: "",
        condition: "",
        financialNeed: "",
        insuranceStatus: "",
        additionalInfo: ""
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
            <main className="min-h-screen bg-gradient-to-br from-slate-50 to-green-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </main>
        )
    }

    if (!isAuthenticated) {
        return null
    }

    const handleInputChange = (field: string, value: string) => {
        setApplicationForm(prev => ({ ...prev, [field]: value }))
    }

    const submitApplication = () => {
        // Simulate application submission
        alert("Application submitted successfully! You will be contacted within 2-3 business days.")
        setApplicationForm({
            name: "",
            email: "",
            phone: "",
            condition: "",
            financialNeed: "",
            insuranceStatus: "",
            additionalInfo: ""
        })
    }

    const contactProvider = (provider: InsuranceProvider) => {
        const message = `Contacting ${provider.name}...\n\nPhone: ${provider.contactInfo.phone}\nEmail: ${provider.contactInfo.email}\nWebsite: ${provider.contactInfo.website}`
        alert(message)
    }

    const contactNGO = (ngo: NGO) => {
        const message = `Contacting ${ngo.name}...\n\nPhone: ${ngo.contactInfo.phone}\nEmail: ${ngo.contactInfo.email}\nWebsite: ${ngo.contactInfo.website}`
        alert(message)
    }

    const applyToNGO = (ngo: NGO) => {
        const message = `Application process for ${ngo.name}:\n\n${ngo.applicationProcess}\n\nRequired Documents:\n${ngo.documentsRequired.map(doc => `• ${doc}`).join('\n')}\n\nProcessing Time: ${ngo.processingTime}`
        alert(message)
    }

    const applyToGrant = (grant: GrantProgram) => {
        const message = `Application for ${grant.name}:\n\nOrganization: ${grant.organization}\nAmount: ${grant.amount}\nDeadline: ${grant.deadline}\n\nApplication Process:\n${grant.applicationProcess}\n\nRequired Documents:\n${grant.documentsRequired.map(doc => `• ${doc}`).join('\n')}`
        alert(message)
    }

    const downloadGrantInfo = (grant: GrantProgram) => {
        const grantData = {
            name: grant.name,
            organization: grant.organization,
            amount: grant.amount,
            description: grant.description,
            eligibility: grant.eligibility,
            deadline: grant.deadline,
            applicationProcess: grant.applicationProcess,
            documentsRequired: grant.documentsRequired,
            website: grant.website,
            contactInfo: grant.contactInfo
        }

        const dataStr = JSON.stringify(grantData, null, 2)
        const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr)

        const exportFileDefaultName = `grant-info-${grant.name.replace(/\s+/g, '-').toLowerCase()}.json`

        const linkElement = document.createElement('a')
        linkElement.setAttribute('href', dataUri)
        linkElement.setAttribute('download', exportFileDefaultName)
        linkElement.click()
    }

    const callEmergency = () => {
        window.open('tel:911')
    }

    const callPoisonControl = () => {
        window.open('tel:1-800-222-1222')
    }

    const callCrisisHotline = () => {
        window.open('tel:988')
    }

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'government': return 'text-blue-600 bg-blue-100'
            case 'private': return 'text-green-600 bg-green-100'
            case 'nonprofit': return 'text-purple-600 bg-purple-100'
            default: return 'text-gray-600 bg-gray-100'
        }
    }

    const filteredInsurance = insuranceProviders.filter(provider => {
        const matchesSearch = provider.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            provider.coverage.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesType = selectedType === "all" || provider.type === selectedType
        return matchesSearch && matchesType
    })

    const filteredNGOs = ngos.filter(ngo => {
        return ngo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            ngo.focus.toLowerCase().includes(searchTerm.toLowerCase()) ||
            ngo.description.toLowerCase().includes(searchTerm.toLowerCase())
    })

    return (
        <main className="min-h-screen bg-gradient-to-br from-slate-50 to-green-50">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="text-center mb-12">
                    <Badge className="mb-4 bg-green-100 text-green-700 hover:bg-green-200">
                        Financial Assistance
                    </Badge>
                    <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
                        Insurance & NGO Support
                    </h1>
                    <p className="text-xl text-slate-600 max-w-3xl mx-auto">
                        Find financial assistance for stem cell treatments through insurance providers, NGOs, and grant programs
                    </p>
                </div>

                <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="space-y-6">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="insurance">Insurance</TabsTrigger>
                        <TabsTrigger value="ngos">NGOs</TabsTrigger>
                        <TabsTrigger value="grants">Grants</TabsTrigger>
                        <TabsTrigger value="apply">Apply</TabsTrigger>
                    </TabsList>

                    {/* Insurance Tab */}
                    <TabsContent value="insurance" className="space-y-6">
                        {/* Search and Filters */}
                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex flex-col md:flex-row gap-4">
                                    <div className="flex-1">
                                        <Input
                                            placeholder="Search insurance providers..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                    <select
                                        value={selectedType}
                                        onChange={(e) => setSelectedType(e.target.value)}
                                        className="px-4 py-2 border border-gray-300 rounded-md"
                                    >
                                        <option value="all">All Types</option>
                                        <option value="government">Government</option>
                                        <option value="private">Private</option>
                                        <option value="nonprofit">Nonprofit</option>
                                    </select>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Insurance Providers */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredInsurance.map((provider) => (
                                <Card key={provider.id} className="hover:shadow-lg transition-shadow">
                                    <CardHeader>
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <CardTitle className="text-lg">{provider.name}</CardTitle>
                                                <Badge className={getTypeColor(provider.type)}>
                                                    {provider.type}
                                                </Badge>
                                            </div>
                                            <div className="flex items-center space-x-1">
                                                <Star className="h-4 w-4 text-yellow-400 fill-current" />
                                                <span className="text-sm font-medium">{provider.rating}</span>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            <div>
                                                <h4 className="font-medium text-sm text-gray-600">Coverage</h4>
                                                <p className="text-sm">{provider.coverage}</p>
                                            </div>

                                            <div>
                                                <h4 className="font-medium text-sm text-gray-600">Coverage Amount</h4>
                                                <p className="text-sm font-semibold text-green-600">{provider.coverageAmount}</p>
                                            </div>

                                            <div>
                                                <h4 className="font-medium text-sm text-gray-600">Eligibility</h4>
                                                <div className="flex flex-wrap gap-1">
                                                    {provider.eligibility.slice(0, 2).map((item, index) => (
                                                        <Badge key={index} variant="secondary" className="text-xs">
                                                            {item}
                                                        </Badge>
                                                    ))}
                                                    {provider.eligibility.length > 2 && (
                                                        <Badge variant="secondary" className="text-xs">
                                                            +{provider.eligibility.length - 2} more
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                <Button size="sm" className="flex-1" onClick={() => contactProvider(provider)}>
                                                    <Phone className="mr-2 h-4 w-4" />
                                                    Contact
                                                </Button>
                                                <Button size="sm" variant="outline" onClick={() => window.open(`https://${provider.contactInfo.website}`, '_blank')}>
                                                    <ExternalLink className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </TabsContent>

                    {/* NGOs Tab */}
                    <TabsContent value="ngos" className="space-y-6">
                        {/* Search */}
                        <Card>
                            <CardContent className="pt-6">
                                <Input
                                    placeholder="Search NGOs and organizations..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </CardContent>
                        </Card>

                        {/* NGOs */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {filteredNGOs.map((ngo) => (
                                <Card key={ngo.id} className="hover:shadow-lg transition-shadow">
                                    <CardHeader>
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                                    <Building className="h-6 w-6 text-gray-600" />
                                                </div>
                                                <div>
                                                    <CardTitle className="text-lg">{ngo.name}</CardTitle>
                                                    <p className="text-sm text-gray-600">{ngo.focus}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center space-x-1">
                                                <Star className="h-4 w-4 text-yellow-400 fill-current" />
                                                <span className="text-sm font-medium">{ngo.rating}</span>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            <p className="text-sm text-gray-600">{ngo.description}</p>

                                            <div>
                                                <h4 className="font-medium text-sm text-gray-600 mb-2">Services</h4>
                                                <div className="flex flex-wrap gap-1">
                                                    {ngo.services.map((service, index) => (
                                                        <Badge key={index} variant="secondary" className="text-xs">
                                                            {service}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4 text-sm">
                                                <div>
                                                    <h4 className="font-medium text-gray-600">Funding Available</h4>
                                                    <p className="font-semibold text-green-600">{ngo.fundingAvailable}</p>
                                                </div>
                                                <div>
                                                    <h4 className="font-medium text-gray-600">Processing Time</h4>
                                                    <p className="font-semibold">{ngo.processingTime}</p>
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                <Button size="sm" className="flex-1" onClick={() => applyToNGO(ngo)}>
                                                    <FileText className="mr-2 h-4 w-4" />
                                                    Apply Now
                                                </Button>
                                                <Button size="sm" variant="outline" onClick={() => contactNGO(ngo)}>
                                                    <ExternalLink className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </TabsContent>

                    {/* Grants Tab */}
                    <TabsContent value="grants" className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {grantPrograms.map((grant) => (
                                <Card key={grant.id} className="hover:shadow-lg transition-shadow">
                                    <CardHeader>
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <CardTitle className="text-lg">{grant.name}</CardTitle>
                                                <p className="text-sm text-gray-600">{grant.organization}</p>
                                            </div>
                                            <Badge className="bg-green-100 text-green-700">
                                                {grant.amount}
                                            </Badge>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            <p className="text-sm text-gray-600">{grant.description}</p>

                                            <div>
                                                <h4 className="font-medium text-sm text-gray-600 mb-2">Eligibility</h4>
                                                <div className="flex flex-wrap gap-1">
                                                    {grant.eligibility.map((item, index) => (
                                                        <Badge key={index} variant="secondary" className="text-xs">
                                                            {item}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4 text-sm">
                                                <div>
                                                    <h4 className="font-medium text-gray-600">Deadline</h4>
                                                    <p className="font-semibold">{grant.deadline}</p>
                                                </div>
                                                <div>
                                                    <h4 className="font-medium text-gray-600">Amount</h4>
                                                    <p className="font-semibold text-green-600">{grant.amount}</p>
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                <Button size="sm" className="flex-1" onClick={() => applyToGrant(grant)}>
                                                    <ExternalLink className="mr-2 h-4 w-4" />
                                                    Apply
                                                </Button>
                                                <Button size="sm" variant="outline" onClick={() => downloadGrantInfo(grant)}>
                                                    <Download className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </TabsContent>

                    {/* Apply Tab */}
                    <TabsContent value="apply" className="space-y-6">
                        <Card className="max-w-2xl mx-auto">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <HandHeart className="h-5 w-5" />
                                    Financial Assistance Application
                                </CardTitle>
                                <p className="text-gray-600">
                                    Complete this form to be matched with appropriate financial assistance programs
                                </p>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="name">Full Name</Label>
                                        <Input
                                            id="name"
                                            value={applicationForm.name}
                                            onChange={(e) => handleInputChange('name', e.target.value)}
                                            placeholder="Enter your full name"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="email">Email Address</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={applicationForm.email}
                                            onChange={(e) => handleInputChange('email', e.target.value)}
                                            placeholder="Enter your email"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="phone">Phone Number</Label>
                                        <Input
                                            id="phone"
                                            value={applicationForm.phone}
                                            onChange={(e) => handleInputChange('phone', e.target.value)}
                                            placeholder="Enter your phone number"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="condition">Medical Condition</Label>
                                        <Input
                                            id="condition"
                                            value={applicationForm.condition}
                                            onChange={(e) => handleInputChange('condition', e.target.value)}
                                            placeholder="Enter your condition"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="financialNeed">Financial Need Description</Label>
                                    <Textarea
                                        id="financialNeed"
                                        value={applicationForm.financialNeed}
                                        onChange={(e) => handleInputChange('financialNeed', e.target.value)}
                                        placeholder="Describe your financial situation and need for assistance..."
                                        rows={3}
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="insuranceStatus">Current Insurance Status</Label>
                                    <select
                                        id="insuranceStatus"
                                        value={applicationForm.insuranceStatus}
                                        onChange={(e) => handleInputChange('insuranceStatus', e.target.value)}
                                        className="w-full p-2 border border-gray-300 rounded-md"
                                    >
                                        <option value="">Select insurance status</option>
                                        <option value="none">No insurance</option>
                                        <option value="medicare">Medicare</option>
                                        <option value="medicaid">Medicaid</option>
                                        <option value="private">Private insurance</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <Label htmlFor="additionalInfo">Additional Information</Label>
                                    <Textarea
                                        id="additionalInfo"
                                        value={applicationForm.additionalInfo}
                                        onChange={(e) => handleInputChange('additionalInfo', e.target.value)}
                                        placeholder="Any additional information that might help with your application..."
                                        rows={3}
                                    />
                                </div>

                                <Button
                                    onClick={submitApplication}
                                    className="w-full"
                                    disabled={!applicationForm.name || !applicationForm.email || !applicationForm.phone}
                                >
                                    <CheckCircle className="mr-2 h-4 w-4" />
                                    Submit Application
                                </Button>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

                {/* Quick Stats */}
                <Card className="mt-12">
                    <CardHeader>
                        <CardTitle>Financial Assistance Statistics</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <div className="text-center">
                                <div className="bg-blue-100 p-4 rounded-full w-fit mx-auto mb-4">
                                    <DollarSign className="h-8 w-8 text-blue-600" />
                                </div>
                                <h3 className="text-2xl font-bold text-blue-600">$2.5M+</h3>
                                <p className="text-sm text-gray-600">Total Assistance Provided</p>
                            </div>
                            <div className="text-center">
                                <div className="bg-green-100 p-4 rounded-full w-fit mx-auto mb-4">
                                    <Users className="h-8 w-8 text-green-600" />
                                </div>
                                <h3 className="text-2xl font-bold text-green-600">1,200+</h3>
                                <p className="text-sm text-gray-600">Patients Helped</p>
                            </div>
                            <div className="text-center">
                                <div className="bg-purple-100 p-4 rounded-full w-fit mx-auto mb-4">
                                    <Building className="h-8 w-8 text-purple-600" />
                                </div>
                                <h3 className="text-2xl font-bold text-purple-600">50+</h3>
                                <p className="text-sm text-gray-600">Partner Organizations</p>
                            </div>
                            <div className="text-center">
                                <div className="bg-orange-100 p-4 rounded-full w-fit mx-auto mb-4">
                                    <TrendingUp className="h-8 w-8 text-orange-600" />
                                </div>
                                <h3 className="text-2xl font-bold text-orange-600">95%</h3>
                                <p className="text-sm text-gray-600">Success Rate</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Resources */}
                <Card className="mt-8">
                    <CardHeader>
                        <CardTitle>Additional Resources</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="text-center">
                                <div className="bg-red-100 p-4 rounded-full w-fit mx-auto mb-4">
                                    <Phone className="h-8 w-8 text-red-600" />
                                </div>
                                <h3 className="font-semibold mb-2">Emergency Assistance</h3>
                                <p className="text-sm text-gray-600">
                                    Immediate financial help for urgent medical needs
                                </p>
                            </div>
                            <div className="text-center">
                                <div className="bg-blue-100 p-4 rounded-full w-fit mx-auto mb-4">
                                    <FileText className="h-8 w-8 text-blue-600" />
                                </div>
                                <h3 className="font-semibold mb-2">Documentation Help</h3>
                                <p className="text-sm text-gray-600">
                                    Assistance with application forms and required documents
                                </p>
                            </div>
                            <div className="text-center">
                                <div className="bg-green-100 p-4 rounded-full w-fit mx-auto mb-4">
                                    <Heart className="h-8 w-8 text-green-600" />
                                </div>
                                <h3 className="font-semibold mb-2">Patient Support</h3>
                                <p className="text-sm text-gray-600">
                                    Emotional and practical support throughout the process
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </main>
    )
}
