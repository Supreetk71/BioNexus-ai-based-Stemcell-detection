"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import { Menu, X, User, Settings, LogOut, UserCircle } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useRouter } from "next/navigation"
import { auth as firebaseAuth } from "@/lib/firebaseConfig";
import type { Auth } from "firebase/auth";
import { onAuthStateChanged, signOut, User as FirebaseUser, signInWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import { User as UserIcon } from "lucide-react";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userRole, setUserRole] = useState<string>("")
  const [userName, setUserName] = useState<string>("")
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setMounted(true)

    const checkLoginStatus = () => {
      const localUser = localStorage.getItem("user");
      if (localUser) {
        try {
          const parsed = JSON.parse(localUser);
          setIsLoggedIn(true);
          setUserName(parsed.name || "User");
          setUserRole(parsed.role || "");
          return true;
        } catch (e) {
          console.error("Error parsing user data", e);
        }
      }
      return false;
    };

    // Check initial status
    if (!checkLoginStatus()) {
      // Only verify firebase if local storage is empty
      if (typeof window !== "undefined" && firebaseAuth) {
        const unsubscribe = onAuthStateChanged(firebaseAuth as Auth, async (user: FirebaseUser | null) => {
          if (user) {
            setIsLoggedIn(true)
            setUserName(user.displayName || user.email || "User")
            // Fetch role from Firestore keys if needed
            setUserRole("user"); // Default or fetch
          } else {
            // Double check local storage before clearing (in case mock login happened)
            if (!localStorage.getItem("user")) {
              setIsLoggedIn(false)
              setUserRole("")
              setUserName("")
            }
          }
        });
        return () => unsubscribe();
      }
    }

    // Listen for mock login events
    const handleAuthChange = () => {
      checkLoginStatus();
    };
    window.addEventListener("authStateChanged", handleAuthChange);

    return () => {
      window.removeEventListener("authStateChanged", handleAuthChange);
    };
  }, [])

  const handleLogout = async () => {
    if (firebaseAuth) {
      await signOut(firebaseAuth as Auth);
    }
    setIsLoggedIn(false)
    setUserRole("")
    setUserName("")
    setIsOpen(false)
    router.push("/")
  }

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  console.log("[v0] Navbar render - isLoggedIn:", isLoggedIn, "userRole:", userRole, "userName:", userName)

  if (!mounted) return null // <-- Add this line to prevent SSR mismatch

  return (
    <nav className="bg-background border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="text-2xl font-bold text-primary">
              BioNexsus
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              {isLoggedIn ? (
                <>
                  <Link
                    href={userRole === "doctor" ? "/doctor-dashboard" : "/user-dashboard"}
                    className="text-foreground hover:text-primary transition-colors"
                  >
                    Dashboard
                  </Link>
                  {userRole !== "doctor" && (
                    <Link href="/matches" className="text-foreground hover:text-primary transition-colors">
                      My Matches
                    </Link>
                  )}
                  <Link href="/health-assessment" className="text-foreground hover:text-primary transition-colors">
                    Health Assessment
                  </Link>
                  <Link href="/consultation" className="text-foreground hover:text-primary transition-colors">
                    Consultation
                  </Link>
                  <Link href="/financial-assistance" className="text-foreground hover:text-primary transition-colors">
                    Financial Aid
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/" className="text-foreground hover:text-primary transition-colors">
                    Home
                  </Link>
                  <Link href="/about" className="text-foreground hover:text-primary transition-colors">
                    About Us
                  </Link>
                  <Link href="/services" className="text-foreground hover:text-primary transition-colors">
                    Services
                  </Link>
                  <Link href="/why-us" className="text-foreground hover:text-primary transition-colors">
                    Why Us
                  </Link>
                  <Link href="/awareness" className="text-foreground hover:text-primary transition-colors">
                    Awareness
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Desktop Auth Section */}
          <div className="hidden md:flex items-center space-x-4">
            {isLoggedIn ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  {/* Use a button for accessibility */}
                  <button
                    className="relative h-8 w-8 rounded-full flex items-center justify-center focus:outline-none"
                    aria-label="Open user menu"
                  >
                    <UserIcon className="h-6 w-6" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div>
                      <div className="font-medium">{userName}</div>
                      <div className="text-xs text-muted-foreground">{firebaseAuth?.currentUser?.email}</div>
                      <div className="text-xs text-muted-foreground capitalize">{userRole}</div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/settings" className="flex items-center">
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button variant="outline" asChild>
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild>
                  <Link href="/register">Sign Up</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button variant="ghost" size="sm" onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-border">
              {isLoggedIn ? (
                <>
                  <Link
                    href={userRole === "doctor" ? "/doctor-dashboard" : "/user-dashboard"}
                    className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    Dashboard
                  </Link>
                  {userRole !== "doctor" && (
                    <Link
                      href="/matches"
                      className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      My Matches
                    </Link>
                  )}
                  <Link
                    href="/health-assessment"
                    className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    Health Assessment
                  </Link>
                  <Link
                    href="/consultation"
                    className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    Consultation
                  </Link>
                  <Link
                    href="/financial-assistance"
                    className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    Financial Aid
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/"
                    className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    Home
                  </Link>
                  <Link
                    href="/about"
                    className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    About Us
                  </Link>
                  <Link
                    href="/services"
                    className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    Services
                  </Link>
                  <Link
                    href="/why-us"
                    className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    Why Us
                  </Link>
                  <Link
                    href="/awareness"
                    className="block px-3 py-2 text-foreground hover:text-primary transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    Awareness
                  </Link>
                </>
              )}

              <div className="px-3 py-2 space-y-2">
                {isLoggedIn ? (
                  <>
                    <div className="flex items-center space-x-3 py-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src="/placeholder.svg?height=32&width=32" alt={userName} />
                        <AvatarFallback>{getUserInitials(userName)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{userName}</p>
                        <p className="text-xs text-muted-foreground">{userRole === "doctor" ? "Doctor" : "User"}</p>
                      </div>
                    </div>
                    <Link
                      href="/profile"
                      className="flex items-center space-x-2 px-3 py-2 text-foreground hover:text-primary transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      <User className="h-4 w-4" />
                      <span>Profile</span>
                    </Link>
                    <Link
                      href="/settings"
                      className="flex items-center space-x-2 px-3 py-2 text-foreground hover:text-primary transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      <Settings className="h-4 w-4" />
                      <span>Settings</span>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-2 px-3 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors w-full text-left rounded-md"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Log out</span>
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col space-y-2">
                    <Button variant="outline" asChild>
                      <Link href="/login" onClick={() => setIsOpen(false)}>
                        Login
                      </Link>
                    </Button>
                    <Button asChild>
                      <Link href="/register" onClick={() => setIsOpen(false)}>
                        Sign Up
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
