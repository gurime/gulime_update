'use client'
import { ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function GoBack() {
const router = useRouter()

return (
<>
<button 
onClick={() => router.back( )}
className="inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-emerald-900 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"

>
<ArrowLeft aria-hidden="true" className="size-4" />
Go Back
</button>
</>
)
}