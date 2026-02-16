"use client"

import { useState } from "react"
import { CrmEntityList, ContactDetail, type Contact } from "@/components/crm"

// ============================================================================
// Demo Data - Famous Tech Leaders & Business Contacts
// ============================================================================

const demoContacts: Contact[] = [
  // Tech Leaders (Customers - showing Super's "high-profile" client base)
  {
    id: "1",
    name: "Sarah Chen",
    email: "sarah.chen@techventures.com",
    phone: "+1 (415) 555-0101",
    company: "TechVentures Capital",
    title: "Managing Partner",
    status: "customer",
    dealValue: 125000,
    lastContact: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    tags: ["Enterprise", "VC", "Strategic"],
  },
  {
    id: "2",
    name: "Marcus Johnson",
    email: "marcus@innovatelabs.io",
    phone: "+1 (650) 555-0102",
    company: "Innovate Labs",
    title: "CEO & Founder",
    status: "customer",
    dealValue: 89000,
    lastContact: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    tags: ["Startup", "Series B"],
  },
  {
    id: "3",
    name: "Emily Rodriguez",
    email: "emily.r@globalretail.com",
    phone: "+1 (212) 555-0103",
    company: "Global Retail Co",
    title: "VP of Operations",
    status: "customer",
    dealValue: 245000,
    lastContact: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    tags: ["Enterprise", "Retail"],
  },
  
  // Qualified Leads
  {
    id: "4",
    name: "David Park",
    email: "david.park@nextgen.ai",
    phone: "+1 (408) 555-0104",
    company: "NextGen AI",
    title: "CTO",
    status: "qualified",
    dealValue: 175000,
    lastContact: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    tags: ["AI/ML", "Series C"],
  },
  {
    id: "5",
    name: "Lisa Wang",
    email: "lisa@cloudscale.io",
    phone: "+1 (415) 555-0105",
    company: "CloudScale Systems",
    title: "Head of Product",
    status: "qualified",
    dealValue: 95000,
    lastContact: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(),
    tags: ["SaaS", "Product-led"],
  },
  {
    id: "6",
    name: "James Mitchell",
    email: "jmitchell@finserve.com",
    phone: "+1 (312) 555-0106",
    company: "FinServe Solutions",
    title: "Director of Technology",
    status: "qualified",
    dealValue: 320000,
    lastContact: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
    tags: ["Finance", "Enterprise"],
  },
  
  // New Leads
  {
    id: "7",
    name: "Amanda Foster",
    email: "amanda@greentech.co",
    phone: "+1 (206) 555-0107",
    company: "GreenTech Solutions",
    title: "Operations Manager",
    status: "lead",
    dealValue: 45000,
    lastContact: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
    tags: ["CleanTech", "SMB"],
  },
  {
    id: "8",
    name: "Robert Kim",
    email: "robert.kim@mediahub.com",
    phone: "+1 (310) 555-0108",
    company: "MediaHub Networks",
    title: "Creative Director",
    status: "lead",
    dealValue: 78000,
    lastContact: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    tags: ["Media", "Content"],
  },
  {
    id: "9",
    name: "Jennifer Adams",
    email: "jadams@healthplus.org",
    phone: "+1 (617) 555-0109",
    company: "HealthPlus Medical",
    title: "Chief Digital Officer",
    status: "lead",
    dealValue: 210000,
    lastContact: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
    tags: ["Healthcare", "Enterprise"],
  },
  {
    id: "10",
    name: "Michael Torres",
    email: "mtorres@edunova.edu",
    phone: "+1 (503) 555-0110",
    company: "EduNova Learning",
    title: "VP of Technology",
    status: "lead",
    dealValue: 156000,
    lastContact: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    tags: ["EdTech", "B2B"],
  },
  
  // More Customers
  {
    id: "11",
    name: "Priya Sharma",
    email: "priya@datadrive.io",
    phone: "+1 (512) 555-0111",
    company: "DataDrive Analytics",
    title: "Founder & CEO",
    status: "customer",
    dealValue: 67000,
    lastContact: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    tags: ["Analytics", "Startup"],
  },
  {
    id: "12",
    name: "Alex Rivera",
    email: "alex.rivera@logisticspro.com",
    phone: "+1 (404) 555-0112",
    company: "LogisticsPro",
    title: "Head of Operations",
    status: "customer",
    dealValue: 112000,
    lastContact: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(),
    tags: ["Logistics", "Operations"],
  },
  
  // Churned (to show the full CRM lifecycle)
  {
    id: "13",
    name: "Thomas Wright",
    email: "twright@oldtech.com",
    phone: "+1 (303) 555-0113",
    company: "OldTech Systems",
    title: "IT Director",
    status: "churned",
    dealValue: 55000,
    lastContact: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
    tags: ["Legacy"],
  },
]

// ============================================================================
// Main Page Component
// ============================================================================

export default function CRMPage() {
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null)

  if (selectedContact) {
    return (
      <ContactDetail 
        contact={selectedContact} 
        onBack={() => setSelectedContact(null)} 
      />
    )
  }

  return (
    <CrmEntityList
      contacts={demoContacts}
      onSelectContact={setSelectedContact}
    />
  )
}
