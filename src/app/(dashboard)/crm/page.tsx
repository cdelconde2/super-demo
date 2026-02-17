"use client"

import { useState, useEffect } from "react"
import { CrmEntityList, ContactDetail, type Contact } from "@/components/crm"
import { useDemoSync } from "@/lib/demo-sync"

// ============================================================================
// Helper to transform bundle.json data to Contact format
// ============================================================================

function transformToContact(entity: { id: string; name: string; status: string; data: Record<string, unknown> }): Contact {
  const data = entity.data || {}
  const typeToStatus: Record<string, Contact["status"]> = {
    "Lead": "lead",
    "Customer": "customer", 
    "Partner": "qualified",
  }
  
  return {
    id: entity.id,
    name: entity.name,
    email: (data.email as string) || "",
    phone: (data.phone as string) || "",
    company: (data.company as string) || "",
    title: (data.role as string) || "",
    status: typeToStatus[(data.type as string)] || "lead",
    dealValue: Math.floor(Math.random() * 200000) + 50000, // Random deal value for demo
    lastContact: new Date(Date.now() - 1000 * 60 * 60 * 24 * Math.floor(Math.random() * 14)).toISOString(),
    tags: [(data.type as string) || "Lead"],
  }
}

// ============================================================================
// Main Page Component
// ============================================================================

export default function CRMPage() {
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null)
  const [contacts, setContacts] = useState<Contact[]>([])
  const { getSystemData, isReady } = useDemoSync()

  useEffect(() => {
    async function loadContacts() {
      if (!isReady) return
      
      const crmData = await getSystemData("crm")
      if (crmData?.entities) {
        const transformed = crmData.entities.map(transformToContact)
        setContacts(transformed)
      }
    }
    
    loadContacts()
  }, [isReady, getSystemData])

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
      contacts={contacts}
      onSelectContact={setSelectedContact}
    />
  )
}
